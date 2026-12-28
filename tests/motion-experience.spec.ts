import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const reviewDir = 'artifacts/visual-review/motion-iteration-3'
mkdirSync(reviewDir, { recursive: true })

interface MotionReviewPerf {
  measuring: boolean
  startedAt: number
  endedAt: number
  frameDeltas: number[]
  longTaskDurations: number[]
  layoutShiftValues: number[]
}

declare global {
  interface Window { __motionReviewPerf: MotionReviewPerf }
}

const installMotionObserver = () => {
  window.__motionReviewPerf = { measuring: false, startedAt: 0, endedAt: 0, frameDeltas: [], longTaskDurations: [], layoutShiftValues: [] }
  try {
    new PerformanceObserver((list) => {
      if (window.__motionReviewPerf.measuring) list.getEntries().forEach((entry) => window.__motionReviewPerf.longTaskDurations.push(entry.duration))
    }).observe({ type: 'longtask', buffered: true })
  } catch { /* Long task timing is unavailable in some browser builds. */ }
  try {
    new PerformanceObserver((list) => {
      if (window.__motionReviewPerf.measuring) list.getEntries().forEach((entry) => {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean }
        if (!shift.hadRecentInput) window.__motionReviewPerf.layoutShiftValues.push(shift.value)
      })
    }).observe({ type: 'layout-shift', buffered: true } as PerformanceObserverInit)
  } catch { /* Layout shift timing is unavailable in some browser builds. */ }
  let previousFrame = 0
  const sampleFrame = (time: number) => {
    if (window.__motionReviewPerf.measuring) {
      if (previousFrame) window.__motionReviewPerf.frameDeltas.push(time - previousFrame)
      previousFrame = time
    } else previousFrame = 0
    requestAnimationFrame(sampleFrame)
  }
  requestAnimationFrame(sampleFrame)
}

const readMotionPerf = () => {
  const perf = window.__motionReviewPerf
  perf.measuring = false
  perf.endedAt = performance.now()
  const durationMs = Math.max(1, perf.endedAt - perf.startedAt)
  const sortedFrames = [...perf.frameDeltas].sort((a, b) => a - b)
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
  return {
    durationMs: Math.round(durationMs),
    frames: perf.frameDeltas.length,
    averageFps: Math.round(perf.frameDeltas.length / durationMs * 1000),
    p95FrameMs: sortedFrames.length ? Math.round(sortedFrames[Math.min(sortedFrames.length - 1, Math.floor(sortedFrames.length * 0.95))] * 10) / 10 : null,
    framesOver50ms: perf.frameDeltas.filter((delta) => delta > 50).length,
    longTaskCount: perf.longTaskDurations.length,
    longTaskTotalMs: Math.round(sum(perf.longTaskDurations)),
    layoutShiftCount: perf.layoutShiftValues.length,
    layoutShiftScore: Math.round(sum(perf.layoutShiftValues) * 10000) / 10000,
  }
}

test('desktop motion sequence stays scroll-led and captures the three story chapters', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' })
  await context.addInitScript(installMotionObserver)
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/#/')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1400)
  await page.screenshot({ path: join(reviewDir, 'desktop-hero.png') })

  const story = page.locator('.signature-story')
  await expect(story).toHaveClass(/signature-story-desktop/)
  const storyTop = await story.evaluate((element) => window.scrollY + element.getBoundingClientRect().top)
  const chapterSamples: Array<{ target: number; scrollY: number; activeStep: string | null }> = []
  for (const [index, target] of [0.13, 0.5, 0.88].entries()) {
    await page.evaluate(({ top, progress }) => window.scrollTo({ top: top + window.innerHeight * 2.35 * progress, behavior: 'instant' }), { top: storyTop, progress: target })
    await page.waitForTimeout(700)
    const activeStep = await story.getAttribute('data-current-step')
    expect(activeStep, `chapter at scroll progress ${target}`).toBe(String(index))
    chapterSamples.push({ target, scrollY: await page.evaluate(() => window.scrollY), activeStep })
    await page.screenshot({ path: join(reviewDir, `desktop-story-${index + 1}.png`) })
  }

  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), storyTop)
  await page.evaluate(() => {
    window.__motionReviewPerf.measuring = true
    window.__motionReviewPerf.startedAt = performance.now()
  })
  const wheelSequence: Array<{ deltaY: number; scrollY: number; activeStep: string | null }> = []
  for (const deltaY of [350, 420, 420, 420, 420, 420]) {
    await page.mouse.wheel(0, deltaY)
    await page.waitForTimeout(120)
    wheelSequence.push({ deltaY, scrollY: await page.evaluate(() => window.scrollY), activeStep: await story.getAttribute('data-current-step') })
  }
  await page.waitForTimeout(100)
  const desktopPerf = await page.evaluate(readMotionPerf)

  const campaign = page.locator('.campaign-main')
  await campaign.scrollIntoViewIfNeeded()
  const campaignTop = await campaign.evaluate((element) => window.scrollY + element.getBoundingClientRect().top)
  await page.evaluate(({ top, height }) => window.scrollTo({ top: top - height * 0.82, behavior: 'instant' }), { top: campaignTop, height: 1000 })
  await page.mouse.move(800, 540)
  await page.waitForTimeout(650)
  await page.screenshot({ path: join(reviewDir, 'desktop-campaign-entry.png') })
  const campaignTransformAtEntry = await campaign.locator('img').evaluate((image) => getComputedStyle(image).transform)
  await page.evaluate(({ top, height }) => window.scrollTo({ top: top - height * 0.2, behavior: 'instant' }), { top: campaignTop, height: 1000 })
  await page.waitForTimeout(650)
  await page.screenshot({ path: join(reviewDir, 'desktop-campaign-exit.png') })
  const campaignTransformAtExit = await campaign.locator('img').evaluate((image) => getComputedStyle(image).transform)
  expect(campaignTransformAtExit).not.toBe(campaignTransformAtEntry)
  expect(errors).toEqual([])

  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
    storyPinHeight: document.querySelector('.signature-pin')?.getBoundingClientRect().height ?? 0,
  }))
  expect(metrics.scrollWidth - metrics.viewportWidth).toBeLessThanOrEqual(1)
  writeFileSync(join(reviewDir, 'desktop-scroll-sequence.json'), JSON.stringify({ metrics, performance: desktopPerf, chapterSamples, wheelSequence, campaignTransformAtEntry, campaignTransformAtExit }, null, 2))
  await context.close()
})

test('mobile stays in native flow and reduced motion leaves story content readable', async ({ browser }) => {
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' })
  await mobileContext.addInitScript(installMotionObserver)
  const mobile = await mobileContext.newPage()
  const mobileErrors: string[] = []
  mobile.on('pageerror', (error) => mobileErrors.push(error.message))
  await mobile.goto('/#/')
  await mobile.evaluate(() => document.fonts.ready)
  await mobile.waitForTimeout(1100)
  await mobile.screenshot({ path: join(reviewDir, 'mobile-hero.png') })
  const story = mobile.locator('.signature-story')
  await expect(story).not.toHaveClass(/signature-story-desktop/)
  const mobileSamples: Array<{ chapter: number; scrollY: number; activeStep: string | null }> = []
  await mobile.evaluate(() => {
    window.__motionReviewPerf.measuring = true
    window.__motionReviewPerf.startedAt = performance.now()
  })
  const storyTop = await story.evaluate((element) => window.scrollY + element.getBoundingClientRect().top)
  for (const [index, progress] of [0.12, 0.47, 0.84].entries()) {
    await mobile.evaluate(({ top, targetProgress }) => window.scrollTo({ top: top + window.innerHeight * 2.1 * targetProgress, behavior: 'instant' }), { top: storyTop, targetProgress: progress })
    await mobile.waitForTimeout(300)
    mobileSamples.push({ chapter: index, scrollY: await mobile.evaluate(() => window.scrollY), activeStep: await story.getAttribute('data-current-step') })
    await mobile.screenshot({ path: join(reviewDir, `mobile-story-${index + 1}.png`) })
  }
  await mobile.waitForTimeout(100)
  const mobilePerf = await mobile.evaluate(readMotionPerf)
  const campaign = mobile.locator('.campaign-main')
  await campaign.scrollIntoViewIfNeeded()
  await mobile.waitForTimeout(450)
  await mobile.screenshot({ path: join(reviewDir, 'mobile-campaign.png') })
  const mobileMetrics = await mobile.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, viewportWidth: window.innerWidth, scrollHeight: document.documentElement.scrollHeight }))
  expect(mobileMetrics.scrollWidth - mobileMetrics.viewportWidth).toBeLessThanOrEqual(1)
  expect(mobileSamples.map((sample) => sample.activeStep)).toEqual(['0', '1', '2'])
  expect(mobileErrors).toEqual([])
  await mobileContext.close()

  const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const reduced = await reducedContext.newPage()
  await reduced.goto('/#/')
  const reducedStory = reduced.locator('.signature-story')
  await expect(reducedStory).not.toHaveClass(/signature-story-desktop/)
  const reducedState = await reducedStory.locator('[data-story-step]').evaluateAll((chapters) => chapters.map((chapter) => ({
    ariaHidden: chapter.getAttribute('aria-hidden'),
    opacity: getComputedStyle(chapter).opacity,
    visibility: getComputedStyle(chapter).visibility,
  })))
  expect(reducedState).toEqual(Array(3).fill({ ariaHidden: 'false', opacity: '1', visibility: 'visible' }))
  await reducedStory.scrollIntoViewIfNeeded()
  await reduced.screenshot({ path: join(reviewDir, 'desktop-reduced-motion.png') })
  writeFileSync(join(reviewDir, 'mobile-and-reduced-scroll-sequence.json'), JSON.stringify({ mobileMetrics, performance: mobilePerf, mobileSamples, reducedState }, null, 2))
  await reducedContext.close()
})
