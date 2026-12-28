import { expect, test } from '@playwright/test'

test('homepage serves the art-directed hero composition for desktop and mobile in both locales', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/#/')
  const image = page.locator('.hero-media img')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('hero-noxera.webp')
  const desktopArt = await image.evaluate(async (element: HTMLImageElement) => {
    await element.decode()
    return { source: new URL(element.currentSrc).pathname, width: element.naturalWidth, height: element.naturalHeight }
  })
  expect(desktopArt.source).toContain('/assets/hero-noxera.webp')
  expect(desktopArt.width).toBeGreaterThan(1500)
  expect(desktopArt.height).toBeGreaterThan(850)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)

  await page.locator('.language-button').click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('hero-noxera.webp')

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain('hero-noxera-mobile.webp')
  const mobileArt = await image.evaluate(async (element: HTMLImageElement) => {
    await element.decode()
    return { source: new URL(element.currentSrc).pathname, width: element.naturalWidth, height: element.naturalHeight }
  })
  expect(mobileArt.source).toContain('/assets/hero-noxera-mobile.webp')
  expect(mobileArt.width).toBe(1024)
  expect(mobileArt.height).toBe(1536)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
  expect(errors).toEqual([])
})
