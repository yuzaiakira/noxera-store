import { useRef, useState } from 'react'
import { ArrowDown, ArrowUpLeft, ArrowUpRight, AudioLines, Camera, CircleArrowOutUpRight, Cpu, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { categories, products } from '../data/catalog'
import { asset } from '../assets'
import { brandName, formatPrice, productName, t } from '../i18n'
import { motionTokens } from '../motion'
import { useStore } from '../store'
import { DirectionArrow, ProductGrid, SectionHeading } from '../components/ui'
import { PhoneModel3D, type PhonePose } from '../components/PhoneModel3D'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const featured = products.find((product) => product.id === 'iphone-16-pro')!

export function HomePage() {
  const language = useStore((s) => s.language)
  const homeRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLElement>(null)
  const storyPoseRef = useRef<PhonePose>({ rotationX: 0.015, rotationY: 0, rotationZ: 0, x: 0, y: 0, scale: 1, cameraX: 0, cameraY: 0.06, cameraZ: 5, targetY: 0.02 })
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterDone, setNewsletterDone] = useState(false)
  const steps = language === 'fa' ? [
    { title: 'ظرافتی که\nدر دست می‌ماند.', body: 'لبه‌های دقیق تیتانیوم؛ محکم، سبک و بی‌نیاز از توضیح اضافه.', spec: 'تیتانیوم گرید ۵ / ۱۹۹ گرم' },
    { title: 'هر لحظه،\nبا جزئیات بیشتر.', body: 'سامانه دوربین حرفه‌ای، برای روزهایی که ارزش دوباره دیدن دارند.', spec: 'دوربین ۴۸ مگاپیکسلی / Dolby Vision' },
    { title: 'قدرت در\nتعادل کامل.', body: 'تراشه A18 Pro با توان بالا و مصرف سنجیده، برای کاری که پیش می‌رود.', spec: 'A18 Pro / تا ۲۷ ساعت پخش' },
  ] : [
    { title: 'A little more\nrefined in hand.', body: 'Precisely finished titanium edges: strong, light and quietly considered.', spec: 'Grade 5 titanium / 199 g' },
    { title: 'More detail\nin every moment.', body: 'A pro camera system for the days you will want to revisit.', spec: '48 MP camera / Dolby Vision' },
    { title: 'Power,\nperfectly balanced.', body: 'A18 Pro performance, tuned for the work and life already in motion.', spec: 'A18 Pro / Up to 27 hours' },
  ]

  useGSAP(() => {
    const root = homeRef.current
    if (!root) return
    root.dataset.motionReady = 'true'

    const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)
    let mm: ReturnType<typeof gsap.matchMedia> | undefined
    let cancelled = false
    const setup = () => {
      if (cancelled) return
      mm = gsap.matchMedia()
      mm.add({
        desktop: '(min-width: 960px) and (hover: hover) and (pointer: fine)',
        touch: '(max-width: 959px) or (pointer: coarse)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      }, ({ conditions }) => {
      const { desktop, reduceMotion } = conditions as { desktop: boolean; reduceMotion: boolean }
      const hero = find<HTMLElement>('.hero')
      const heroMedia = find<HTMLElement>('.hero-media')
      const heroImage = find<HTMLImageElement>('.hero-media img')
      const heroShade = find<HTMLElement>('.hero-shade')
      const heroLines = [...root.querySelectorAll<HTMLElement>('.hero-title-line-inner')]
      const heroEyebrow = find<HTMLElement>('.hero-copy > .eyebrow')
      const heroBody = find<HTMLElement>('.hero-copy > p')
      const heroActions = find<HTMLElement>('.hero-actions')
      const heroBottom = find<HTMLElement>('.hero-bottom')
      const heroCopy = find<HTMLElement>('.hero-copy')
      const categoryCards = [...root.querySelectorAll<HTMLElement>('.category-feature')]
      const campaign = find<HTMLElement>('.campaign-grid')
      const campaignImage = campaign?.querySelector<HTMLElement>('.campaign-main img')
      const campaignCopy = campaign?.querySelector<HTMLElement>('.campaign-content')
      const campaignTiles = campaign ? [...campaign.querySelectorAll<HTMLElement>('.campaign-tile')] : []
      const journal = find<HTMLElement>('.journal-grid')
      const journalImage = find<HTMLImageElement>('.journal-lead-media img')
      const notesTrack = find<HTMLElement>('.home-notes-track')
      const counters = [...root.querySelectorAll<HTMLElement>('[data-count]')]
      const headings = [...root.querySelectorAll<HTMLElement>('.section-heading, .home-newsletter > div')]

      if (reduceMotion) {
        counters.forEach((node) => {
          node.textContent = `${node.dataset.count ?? ''}${node.dataset.suffix ?? ''}`
        })
        return
      }

      const intro = gsap.timeline({ defaults: { ease: motionTokens.ease.editorial } })
      if (hero) {
        intro.fromTo(hero, { clipPath: 'inset(5% 2.4% 5% 2.4%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: motionTokens.duration.cinematic, clearProps: 'clipPath',
        }, 0)
      }
      if (heroMedia && heroImage) {
        intro.fromTo(heroMedia, { autoAlpha: 0.55 }, {
          autoAlpha: 1, duration: 0.9, ease: motionTokens.ease.settle, clearProps: 'opacity,visibility',
        }, 0)
        if (hero) {
          gsap.fromTo(heroImage, { yPercent: 0, scale: 1.02 }, {
            yPercent: desktop ? 8 : 4, scale: 1.08, ease: 'none', immediateRender: false,
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.85 },
          })
        }
      }
      if (heroShade) intro.fromTo(heroShade, { autoAlpha: 0.4 }, { autoAlpha: 1, duration: 0.8 }, 0)
      if (heroEyebrow) intro.from(heroEyebrow, { y: 14, autoAlpha: 0, duration: 0.5, ease: motionTokens.ease.settle }, 0.16)
      if (heroLines.length) intro.from(heroLines, { yPercent: 118, autoAlpha: 0, duration: 0.92, stagger: motionTokens.stagger.editorial }, 0.22)
      if (heroBody) intro.from(heroBody, { y: 14, autoAlpha: 0, duration: 0.55, ease: motionTokens.ease.settle }, 0.64)
      if (heroActions) intro.from(heroActions, { y: 14, autoAlpha: 0, duration: 0.55, ease: motionTokens.ease.settle }, 0.76)
      if (heroBottom) intro.from(heroBottom, { y: 10, autoAlpha: 0, duration: 0.46, ease: motionTokens.ease.soft }, 0.9)

      if (hero && heroCopy) {
        gsap.fromTo(heroCopy, { y: 0, autoAlpha: 1 }, {
          y: desktop ? -42 : -20, autoAlpha: 0.12, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.7 },
        })
      }

      const metrics = [...root.querySelectorAll<HTMLElement>('.home-metric')]
      if (metrics.length) {
        gsap.fromTo(metrics, { y: 26, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: motionTokens.duration.reveal, stagger: 0.08,
          ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
          scrollTrigger: { trigger: root.querySelector('.home-metrics'), start: 'top 86%', once: true },
        })
      }

      counters.forEach((node) => {
        const end = Number(node.dataset.count ?? 0)
        const suffix = node.dataset.suffix ?? ''
        const state = { value: 0 }
        node.textContent = `0${suffix}`
        gsap.to(state, {
          value: end, duration: 1.2, ease: 'power2.out',
          scrollTrigger: { trigger: node, start: 'top 90%', once: true },
          onUpdate: () => { node.textContent = `${Math.round(state.value)}${suffix}` },
        })
      })

      if (notesTrack) {
        const loopWidth = notesTrack.scrollWidth / 2
        gsap.to(notesTrack, { xPercent: -50, duration: Math.max(24, loopWidth / 36), ease: 'none', repeat: -1 })
      }

      headings.forEach((heading) => {
        gsap.fromTo(heading, { y: 28, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 0.78, ease: motionTokens.ease.editorial,
          scrollTrigger: { trigger: heading, start: 'top 86%', once: true },
        })
      })

      categoryCards.forEach((card, index) => {
        const media = card.querySelector<HTMLElement>('.category-media')
        const image = card.querySelector('img')
        const copy = card.querySelector('.category-copy')
        if (media) {
          gsap.fromTo(media, {
            clipPath: desktop ? 'inset(14% 10% 14% 10%)' : 'inset(8% 6% 8% 6%)',
            autoAlpha: 0.4,
          }, {
            clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, ease: 'none',
            scrollTrigger: { trigger: card, start: 'top 90%', end: 'top 52%', scrub: 0.72 },
          })
        }
        if (image) {
          gsap.fromTo(image, { yPercent: -7, scale: 1.14 }, {
            yPercent: 7, scale: 1.04, ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.9 },
          })
        }
        if (copy) {
          gsap.fromTo(copy, { y: 18, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.62, delay: index * 0.03, ease: motionTokens.ease.settle,
            scrollTrigger: { trigger: card, start: 'top 78%', once: true },
          })
        }
      })

      if (campaign && campaignImage) {
        gsap.fromTo(campaignImage,
          desktop ? { clipPath: 'inset(0% 8% 0% 8%)', scale: 1.1, yPercent: 3 } : { scale: 1.05, yPercent: 1.5 },
          {
            clipPath: 'inset(0% 0% 0% 0%)', scale: 1, yPercent: 0, ease: 'none',
            scrollTrigger: { trigger: campaign, start: 'top 82%', end: 'top 20%', scrub: 0.62, invalidateOnRefresh: true },
          },
        )
        if (campaignCopy) {
          gsap.fromTo(campaignCopy, { y: 36, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, ease: motionTokens.ease.editorial,
            scrollTrigger: { trigger: campaign, start: 'top 76%', end: 'top 34%', scrub: 0.5, invalidateOnRefresh: true },
          })
        }
        campaignTiles.forEach((tile) => {
          const tileImage = tile.querySelector('img')
          gsap.fromTo(tile, { y: 30, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.74, ease: motionTokens.ease.settle,
            scrollTrigger: { trigger: tile, start: 'top 86%', once: true },
          })
          if (tileImage) {
            gsap.fromTo(tileImage, { yPercent: -6, scale: 1.1 }, {
              yPercent: 6, scale: 1.02, ease: 'none',
              scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: 0.85 },
            })
          }
        })
      }

      const promises = [...root.querySelectorAll<HTMLElement>('.promise-strip > div')]
      if (promises.length) {
        gsap.fromTo(promises, { y: 22, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 0.64, stagger: 0.08, ease: motionTokens.ease.settle,
          scrollTrigger: { trigger: root.querySelector('.promise-strip'), start: 'top 88%', once: true },
        })
      }

      if (journal) {
        gsap.fromTo(journal.children, { y: 26, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: motionTokens.ease.settle,
          scrollTrigger: { trigger: journal, start: 'top 84%', once: true },
        })
      }
      if (journalImage) {
        gsap.fromTo(journalImage, { scale: 1.12, yPercent: -4 }, {
          scale: 1.02, yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: root.querySelector('.journal-lead'), start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        })
      }

      const newsletter = find<HTMLElement>('.home-newsletter')
      if (newsletter) {
        gsap.fromTo(newsletter, { clipPath: 'inset(8% 0% 8% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: newsletter, start: 'top 90%', end: 'top 55%', scrub: 0.6 },
        })
      }

      return () => {
        counters.forEach((node) => {
          node.textContent = `${node.dataset.count ?? ''}${node.dataset.suffix ?? ''}`
        })
      }
      }, root)
      ScrollTrigger.refresh()
    }

    const frame = requestAnimationFrame(setup)
    const refresh = () => ScrollTrigger.refresh()
    void document.fonts.ready.then(refresh)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      mm?.revert()
    }
  }, { scope: homeRef, dependencies: [language], revertOnUpdate: true })

  useGSAP(() => {
    const story = storyRef.current
    if (!story) return

    const chapters = [...story.querySelectorAll<HTMLElement>('[data-story-step]')]
    const progressButtons = [...story.querySelectorAll<HTMLButtonElement>('[data-story-target]')]
    const count = story.querySelector<HTMLElement>('.signature-art-count')
    const glow = story.querySelector<HTMLElement>('.signature-glow')
    const pin = story.querySelector<HTMLElement>('.signature-pin')
    const pose = storyPoseRef.current
    const edges = [0, 0.28, 0.65, 1]
    let activeChapter = -1

    const setActiveChapter = (index: number, pinned: boolean) => {
      if (index === activeChapter) return
      activeChapter = index
      story.dataset.currentStep = String(index)
      chapters.forEach((chapter, chapterIndex) => {
        chapter.setAttribute('aria-hidden', String(pinned && chapterIndex !== index))
        chapter.classList.toggle('is-current', chapterIndex === index)
      })
      progressButtons.forEach((button, buttonIndex) => {
        button.classList.toggle('active', buttonIndex === index)
        if (buttonIndex === index) button.setAttribute('aria-current', 'step')
        else button.removeAttribute('aria-current')
      })
      if (count) count.textContent = `0${index + 1} / 03`
    }

    const mm = gsap.matchMedia()
    mm.add({
      desktop: '(min-width: 960px) and (hover: hover) and (pointer: fine)',
      touch: '(max-width: 959px) or (pointer: coarse)',
      tall: '(min-height: 560px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, ({ conditions }) => {
      const { desktop, touch, tall, reduceMotion } = conditions as { desktop: boolean; touch: boolean; tall: boolean; reduceMotion: boolean }
      const pinnedDesktop = desktop && !reduceMotion
      const pinnedMobile = touch && tall && !desktop && !reduceMotion
      const pinnedStory = pinnedDesktop || pinnedMobile
      story.classList.toggle('signature-story-desktop', pinnedDesktop)
      story.classList.toggle('signature-story-mobile', pinnedMobile)
      chapters.forEach((chapter) => chapter.setAttribute('aria-hidden', 'false'))
      progressButtons.forEach((button) => button.style.setProperty('--stage-progress', '0%'))
      setActiveChapter(0, pinnedStory)

      Object.assign(pose, {
        rotationX: 0.015, rotationY: 0, rotationZ: 0,
        x: 0, y: 0, scale: 1,
        cameraX: 0, cameraY: 0.06, cameraZ: 5, targetY: 0.02,
      } satisfies PhonePose)

      if (reduceMotion || chapters.length < 3) {
        const observer = new IntersectionObserver((entries) => {
          const center = window.innerHeight / 2
          const nearest = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => Math.abs(a.boundingClientRect.top + a.boundingClientRect.height / 2 - center) - Math.abs(b.boundingClientRect.top + b.boundingClientRect.height / 2 - center))[0]
          const target = nearest?.target as HTMLElement | undefined
          if (target) setActiveChapter(Number(target.dataset.storyStep), false)
        }, { rootMargin: '-34% 0px -34% 0px' })
        chapters.forEach((chapter) => observer.observe(chapter))
        return () => {
          observer.disconnect()
          story.classList.remove('signature-story-desktop')
          story.classList.remove('signature-story-mobile')
        }
      }

      if (pinnedStory) {
        gsap.set(chapters, { autoAlpha: 0, y: 18 })
        gsap.set(chapters[0]!, { autoAlpha: 1, y: 0 })
      }
      if (glow) gsap.set(glow, { xPercent: 0, yPercent: 0, scale: 1, opacity: 0.35 })

      const updateProgress = (progress: number) => {
        const active = progress < edges[1]! ? 0 : progress < edges[2]! ? 1 : 2
        setActiveChapter(active, pinnedStory)
        progressButtons.forEach((button, index) => {
          const localProgress = gsap.utils.clamp(0, 1, (progress - edges[index]!) / (edges[index + 1]! - edges[index]!))
          button.style.setProperty('--stage-progress', `${localProgress * 100}%`)
        })
      }

      const storyTimeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: 'iphone-signature-story',
          trigger: story,
          pin: pinnedStory ? pin : false,
          start: 'top top',
          end: () => pinnedDesktop ? `+=${Math.round(window.innerHeight * 3)}` : pinnedMobile ? `+=${Math.round(window.innerHeight * 2.1)}` : 'bottom 60%',
          scrub: pinnedDesktop ? 0.9 : pinnedMobile ? 0.78 : 0.72,
          anticipatePin: pinnedStory ? 1 : 0,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => updateProgress(trigger.progress),
        },
      })

      storyTimeline.addLabel('design', 0)
      storyTimeline.to(pose, {
        rotationX: 0.035, rotationY: 0.16, rotationZ: -0.012,
        x: -0.025, y: 0.025, scale: 1.035,
        cameraX: -0.045, cameraY: 0.08, cameraZ: 4.9, targetY: 0.03,
        duration: 0.9,
      }, 0)
      if (glow) storyTimeline.to(glow, { scale: 1.12, xPercent: 8, yPercent: -3, opacity: 0.3, duration: 0.9 }, 0)

      storyTimeline.addLabel('camera', 0.9)
      storyTimeline.to(pose, {
        rotationX: -0.025, rotationY: 2.35, rotationZ: 0.018,
        x: 0.035, y: 0, scale: 1.02,
        cameraX: -0.08, cameraY: 0.06, cameraZ: 4.72, targetY: 0.08,
        duration: 1.14,
      }, 0.9)
      if (glow) storyTimeline.to(glow, { scale: 1.24, xPercent: -6, yPercent: 5, opacity: 0.24, duration: 1.14 }, 0.9)

      storyTimeline.addLabel('performance', 2.04)
      storyTimeline.to(pose, {
        rotationX: 0, rotationY: Math.PI, rotationZ: -0.01,
        x: 0.015, y: 0.02, scale: 1.075,
        cameraX: 0.025, cameraY: 0.2, cameraZ: 4.28, targetY: 0.43,
        duration: 0.96,
      }, 2.04)
      if (glow) storyTimeline.to(glow, { scale: 1.08, xPercent: 1, yPercent: -7, opacity: 0.36, duration: 0.96 }, 2.04)

      if (pinnedStory && chapters.length >= 3) {
        storyTimeline.to(chapters[0]!, { autoAlpha: 0, y: -14, duration: 0.2, ease: 'power2.inOut' }, 0.82)
        storyTimeline.fromTo(chapters[1]!, { autoAlpha: 0, y: 17 }, { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.inOut', immediateRender: false }, 0.84)
        storyTimeline.to(chapters[1]!, { autoAlpha: 0, y: -14, duration: 0.2, ease: 'power2.inOut' }, 1.92)
        storyTimeline.fromTo(chapters[2]!, { autoAlpha: 0, y: 17 }, { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.inOut', immediateRender: false }, 1.94)
      }

      updateProgress(ScrollTrigger.getById('iphone-signature-story')?.progress ?? 0)
      const refresh = () => ScrollTrigger.refresh()
      const frame = requestAnimationFrame(refresh)
      void document.fonts.ready.then(refresh)
      return () => {
        cancelAnimationFrame(frame)
        story.classList.remove('signature-story-desktop')
        story.classList.remove('signature-story-mobile')
        progressButtons.forEach((button) => button.style.removeProperty('--stage-progress'))
        chapters.forEach((chapter) => {
          chapter.setAttribute('aria-hidden', 'false')
          chapter.classList.remove('is-current')
        })
        delete story.dataset.currentStep
      }
    })

    return () => mm.revert()
  }, { scope: storyRef, dependencies: [language], revertOnUpdate: true })

  const arrivals = products.filter((product) => product.fresh || product.bestseller).slice(0, 8)
  const fa = language === 'fa'
  const metrics = fa ? [
    { value: 10, suffix: '', label: 'دسته منتخب', hint: 'از موبایل تا خانه هوشمند' },
    { value: 48, suffix: '', label: 'محصول نمونه', hint: 'با مشخصات خوانا و قیمت روشن' },
    { value: 7, suffix: '', label: 'روز بازگشت نمونه', hint: 'با بسته‌بندی سالم' },
    { value: 100, suffix: '٪', label: 'خرید شفاف', hint: 'بدون متن ریز و شلوغی اضافه' },
  ] : [
    { value: 10, suffix: '', label: 'Curated categories', hint: 'From phones to smart home' },
    { value: 48, suffix: '', label: 'Sample products', hint: 'Readable specs and clear prices' },
    { value: 7, suffix: '', label: 'Sample return days', hint: 'With intact packaging' },
    { value: 100, suffix: '%', label: 'Clear shopping', hint: 'No fine print or extra noise' },
  ]
  const notes = fa
    ? ['انتخاب آگاهانه', 'مشخصات خوانا', 'قیمت روشن', 'طراحی آرام', 'بدون شلوغی اضافه', 'همراهی محترمانه']
    : ['Considered choice', 'Readable specs', 'Clear pricing', 'Quiet design', 'No extra noise', 'Respectful support']
  const loopedNotes = Array.from({ length: 12 }, () => notes).flat()
  return <div className="home-page" ref={homeRef}>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-media"><picture><source media="(max-width: 760px)" srcSet={asset('assets/hero-noxera-mobile.webp')} /><img src={asset('assets/hero-noxera.webp')} alt="" width="1672" height="941" fetchPriority="high" decoding="async" /></picture></div>
      <div className="hero-shade" />
      <div className="hero-frame" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="hero-content">
        <div className="hero-copy">
          <span className="eyebrow">THE NOXERA EDIT / 06</span>
          <h1 id="hero-title">
            {fa ? <><span className="hero-title-line"><span className="hero-title-line-inner">انتخابی</span></span><span className="hero-title-line"><span className="hero-title-line-inner"><em>فراتر از</em></span></span><span className="hero-title-line"><span className="hero-title-line-inner">روزمره.</span></span></> : <><span className="hero-title-line"><span className="hero-title-line-inner">Make room</span></span><span className="hero-title-line"><span className="hero-title-line-inner">for <em>better</em></span></span><span className="hero-title-line"><span className="hero-title-line-inner">everyday.</span></span></>}
          </h1>
          <p>{fa ? 'فناوری‌هایی که خوب انتخاب شده‌اند، هر روز را بهتر می‌کنند.' : 'Thoughtfully chosen technology makes more of every day.'}</p>
          <div className="hero-actions"><Link className="button button-primary" to="/products">{t(language, 'shop')}<DirectionArrow lang={language} diagonal /></Link><Link className="hero-secondary-link" to="/about">{fa ? 'جهان نُکسرا' : 'The Noxera point of view'}<span>{fa ? <ArrowUpLeft size={15} /> : <ArrowUpRight size={15} />}</span></Link></div>
        </div>
      </div>
      <div className="hero-bottom"><span>01 — 04</span><span className="hero-scroll"><ArrowDown size={14} />{fa ? 'برای کشف بیشتر' : 'Scroll to discover'}</span><span className="hero-coordinate">35°41′N&nbsp; 51°25′E</span></div>
    </section>

    <section className="home-metrics page-gutter" aria-label={fa ? 'نُکسرا در چند عدد' : 'Noxera in a few figures'}>
      {metrics.map((metric, index) => (
        <article className="home-metric" key={metric.label}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <b data-count={metric.value} data-suffix={metric.suffix}>{metric.value}{metric.suffix}</b>
          <strong>{metric.label}</strong>
          <small>{metric.hint}</small>
        </article>
      ))}
    </section>

    <div className="home-notes" aria-hidden="true">
      <div className="home-notes-track">
        {loopedNotes.map((note, index) => <span key={`${note}-${index}`}>{note}</span>)}
      </div>
    </div>

    <section className="home-categories page-gutter content-section">
      <SectionHeading eyebrow={fa ? 'با علاقه‌تان شروع کنید' : 'FIND YOUR NEXT'} title={fa ? 'در چه دنیایی هستید؟' : 'What are you into?'} link={t(language, 'all')} to="/products" />
      <div className="category-feature-grid">
        {categories.slice(0, 6).map((category, index) => <div key={category.id} className={`category-feature category-feature-${index + 1}`}>
          <Link to={`/category/${category.id}`}><span className="category-media"><img src={category.image} alt="" loading="lazy" /></span><span className="category-copy"><span className="eyebrow">0{index + 1} / NOXERA</span><strong>{fa ? category.fa : category.en}</strong><small>{fa ? category.descriptionFa : category.descriptionEn}</small></span><span className="category-arrow"><CircleArrowOutUpRight size={20} /></span></Link>
        </div>)}
      </div>
    </section>

    <section className="signature-story" ref={storyRef} aria-label={language === 'fa' ? 'داستان محصول' : 'Product story'}>
      <div className="signature-pin page-gutter">
        <div className="signature-art">
          <div className="signature-glow" />
          <PhoneModel3D poseRef={storyPoseRef} fallbackSrc={featured.image} alt={productName(language, featured)} />
          <div className="signature-art-label"><span>NOXERA / OBJECT STUDY</span><span className="signature-art-count">01 / 03</span></div>
        </div>
        <div className="signature-copy">
          <span className="eyebrow">A STUDY IN / {language === 'fa' ? 'جزئیات' : 'DETAIL'}</span>
          <div className="signature-copy-intro"><span>{brandName(language, featured)}</span><h2>{productName(language, featured)}</h2><div className="signature-price">{formatPrice(featured.price, language)}</div></div>
          <div className="signature-chapters" aria-label={language === 'fa' ? 'جزئیات محصول' : 'Product details'}>
            {steps.map((step, index) => <article className="signature-chapter" data-story-step={index} key={`${language}-${step.spec}`}>
              <span className="signature-number">0{index + 1}</span><h3>{step.title}</h3><p>{step.body}</p>
              <div className="signature-spec"><span>DETAIL / 0{index + 1}</span><b>{step.spec}</b></div>
            </article>)}
          </div>
          <div className="signature-progress" aria-label={language === 'fa' ? 'بخش‌های داستان' : 'Story chapters'}>
            {steps.map((step, index) => <button key={step.spec} type="button" className={index === 0 ? 'active' : ''} data-story-target={index} aria-current={index === 0 ? 'step' : undefined}
              onClick={(event) => {
                const section = storyRef.current
                const chapterIndex = Number(event.currentTarget.dataset.storyTarget)
                const chapter = section?.querySelector<HTMLElement>(`[data-story-step="${chapterIndex}"]`)
                if (!section || !chapter) return
                const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                const trigger = ScrollTrigger.getById('iphone-signature-story')
                const targets = [0.16, 0.6, 0.84]
                if (trigger) {
                  const targetProgress = targets[chapterIndex] ?? 0.5
                  window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * targetProgress, behavior: reduceMotion ? 'auto' : 'smooth' })
                } else chapter.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
              }} aria-label={`0${index + 1} — ${language === 'fa' ? 'فصل' : 'Chapter'} ${index + 1}`}><span>0{index + 1}</span></button>)}
          </div>
          <Link className="text-link" to={`/product/${featured.id}`}>{t(language, 'details')}<DirectionArrow lang={language} /></Link>
        </div>
      </div>
    </section>

    <section className="home-arrivals page-gutter content-section">
      <SectionHeading eyebrow={language === 'fa' ? 'چیزهای تازه، انتخاب‌های دقیق' : 'NEW AND NOTEWORTHY'} title={t(language, 'newTitle')} link={t(language, 'new')} to="/new" />
      <ProductGrid items={arrivals} />
    </section>

    <section className="campaign-grid page-gutter content-section">
      <Link className="campaign-panel campaign-main" to="/category/audio"><img src={asset('assets/products/headphones.webp')} alt="" loading="lazy" /><div className="campaign-overlay" /><div className="campaign-content"><span className="eyebrow">SOUND, WITHOUT DISTRACTION</span><h2>{language === 'fa' ? <>فضا برای<br />صدای خودتان.</> : <>Find your<br />own frequency.</>}</h2><span className="campaign-link">{language === 'fa' ? 'انتخاب هدفون' : 'Explore headphones'} <DirectionArrow lang={language} diagonal /></span></div><span className="campaign-index">NO. 02 — AUDIO</span></Link>
      <div className="campaign-side">
        <Link className="campaign-tile" to="/category/cameras"><div><span className="eyebrow">THE EVERYDAY FRAME</span><h3>{language === 'fa' ? 'لحظه، ماندگار.' : 'Keep the moment.'}</h3><span>{language === 'fa' ? 'دوربین‌ها' : 'Cameras'} <DirectionArrow lang={language} diagonal /></span></div><img src={asset('assets/products/camera.webp')} alt="" loading="lazy" /></Link>
        <Link className="campaign-tile campaign-tile-light" to="/offers"><div><span className="eyebrow">A GOOD TIME TO CHOOSE</span><h3>{language === 'fa' ? 'انتخاب‌های ویژه' : 'A considered offer.'}</h3><span>{t(language, 'offers')} <DirectionArrow lang={language} diagonal /></span></div><img src={asset('assets/products/watch.webp')} alt="" loading="lazy" /></Link>
      </div>
    </section>

    <section className="home-bestsellers page-gutter content-section">
      <SectionHeading eyebrow={language === 'fa' ? 'بازگشت به محبوب‌ها' : 'THE ONES YOU RETURN TO'} title={t(language, 'best')} link={t(language, 'all')} to="/products" />
      <ProductGrid items={products.filter((product) => product.bestseller).slice(0, 4)} />
    </section>

    <section className="promise-strip page-gutter">
      <div><ShieldCheck /><span><b>{t(language, 'warranty')}</b><small>{language === 'fa' ? 'انتخاب از فروشندگان معتبر' : 'Selected from trusted partners'}</small></span></div>
      <div><Truck /><span><b>{t(language, 'delivery')}</b><small>{language === 'fa' ? 'شفاف، قابل پیگیری، به‌موقع' : 'Clear, trackable and on time'}</small></span></div>
      <div><AudioLines /><span><b>{t(language, 'support')}</b><small>{language === 'fa' ? 'پاسخ‌گویی از آدم‌های واقعی' : 'Helpful people, real answers'}</small></span></div>
      <div><Cpu /><span><b>{t(language, 'secure')}</b><small>{language === 'fa' ? 'فرایندی ساده تا درگاه پرداخت' : 'A straightforward checkout journey'}</small></span></div>
    </section>

    <section className="journal-section page-gutter content-section">
      <SectionHeading eyebrow="NOXERA JOURNAL" title={fa ? 'فناوری، با نگاه انسانی' : 'A closer look at technology'} link={fa ? 'همه داستان‌ها' : 'The journal'} to="/about" />
      <div className="journal-grid">
        <Link className="journal-lead" to="/about"><span className="journal-lead-media"><img src={asset('assets/products/laptop.webp')} alt="" loading="lazy" /></span><div><span className="eyebrow">GUIDE / 04 MIN</span><h3>{fa ? 'یک انتخاب خوب، از کجا شروع می‌شود؟' : 'Where does a good choice begin?'}</h3><p>{fa ? 'چند پرسش کوچک که کمک می‌کنند محصولی مناسب زندگی واقعی‌تان پیدا کنید.' : 'A few small questions that can lead you to the right fit for real life.'}</p><span className="journal-more">{t(language, 'readMore')} <DirectionArrow lang={language} /></span></div></Link>
        <Link className="journal-list-item" to="/category/wearables"><span>01</span><div><span className="eyebrow">FIELD NOTES / 06 MIN</span><h3>{language === 'fa' ? 'داده‌های روزانه، بدون فشار برای بیشتر بودن' : 'Everyday data without the pressure to do more'}</h3></div><DirectionArrow lang={language} /></Link>
        <Link className="journal-list-item" to="/category/audio"><span>02</span><div><span className="eyebrow">OBJECTS / 03 MIN</span><h3>{language === 'fa' ? 'چطور هدفون مناسب گوش و روزمان را پیدا کنیم؟' : 'Finding headphones for your ears and your day'}</h3></div><DirectionArrow lang={language} /></Link>
        <Link className="journal-list-item" to="/category/charging"><span>03</span><div><span className="eyebrow">PRACTICE / 05 MIN</span><h3>{language === 'fa' ? 'میزی مرتب‌تر، ذهنی آسوده‌تر' : 'A clearer desk and a calmer mind'}</h3></div><DirectionArrow lang={language} /></Link>
      </div>
    </section>

    <section className="home-newsletter page-gutter"><div><span className="eyebrow">NOXERA LETTER / VOL. 01</span><h2>{language === 'fa' ? <>نامه‌ای کوتاه<br />برای انتخاب بهتر.</> : <>A note for<br />better choices.</>}</h2><p>{language === 'fa' ? 'راهنماهای کاربردی و انتخاب‌های تازه؛ هر وقت حرفی برای گفتن داشته باشیم.' : 'Useful guides and considered new arrivals, whenever there is something to say.'}</p></div><form onSubmit={(event) => { event.preventDefault(); if (newsletterEmail.includes('@')) setNewsletterDone(true) }}><label htmlFor="home-email">{t(language, 'email')}</label><div><input id="home-email" type="email" placeholder={language === 'fa' ? 'you@example.com' : 'you@example.com'} value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} required /><button type="submit">{newsletterDone ? '✓' : (language === 'fa' ? 'عضویت' : 'Join')} <DirectionArrow lang={language} /></button></div>{newsletterDone && <span className="newsletter-success">{language === 'fa' ? 'ثبت نمایشی انجام شد؛ ایمیلی ارسال نشده.' : 'Demo signup saved locally; no email was sent.'}</span>}</form></section>
    <div className="signature-proxy" aria-hidden="true"><Camera size={15} /></div>
  </div>
}
