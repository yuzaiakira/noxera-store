import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpLeft, ArrowUpRight, AudioLines, Camera, CircleArrowOutUpRight, Cpu, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { categories, products } from '../data/catalog'
import { asset } from '../assets'
import { brandName, formatPrice, productName, t } from '../i18n'
import { motionTokens } from '../motion'
import { useStore } from '../store'
import { DirectionArrow, ProductGrid, SectionHeading } from '../components/ui'

gsap.registerPlugin(ScrollTrigger)

const featured = products.find((product) => product.id === 'iphone-16-pro')!

export function HomePage() {
  const language = useStore((s) => s.language)
  const homeRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLElement>(null)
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

  useEffect(() => {
    const root = homeRef.current
    const story = storyRef.current
    if (!root || !story) return
    root.dataset.motionReady = 'true'

    const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)
    const chapters = [...story.querySelectorAll<HTMLElement>('[data-story-step]')]
    const progressButtons = [...story.querySelectorAll<HTMLButtonElement>('[data-story-target]')]
    let activeChapter = -1
    const setActiveChapter = (index: number) => {
      if (index === activeChapter) return
      activeChapter = index
      story.dataset.currentStep = String(index)
      chapters.forEach((chapter, chapterIndex) => chapter.setAttribute('aria-hidden', String(chapterIndex !== index && story.classList.contains('signature-story-desktop'))))
      progressButtons.forEach((button, buttonIndex) => {
        button.classList.toggle('active', buttonIndex === index)
        if (buttonIndex === index) button.setAttribute('aria-current', 'step')
        else button.removeAttribute('aria-current')
      })
      const count = story.querySelector<HTMLElement>('.signature-art-count')
      if (count) count.textContent = `0${index + 1} / 03`
    }

    const mm = gsap.matchMedia()
    mm.add({
      desktop: '(min-width: 960px) and (hover: hover) and (pointer: fine)',
      touch: '(max-width: 959px) or (pointer: coarse)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, ({ conditions }) => {
      const { desktop, reduceMotion } = conditions as { desktop: boolean; reduceMotion: boolean }
      const hero = find<HTMLElement>('.hero')
      const heroMedia = find<HTMLElement>('.hero-media')
      const heroImage = find<HTMLImageElement>('.hero-media img')
      const heroLines = [...root.querySelectorAll<HTMLElement>('.hero-title-line-inner')]
      const heroEyebrow = find<HTMLElement>('.hero-content > .eyebrow')
      const heroBody = find<HTMLElement>('.hero-content > p')
      const heroActions = find<HTMLElement>('.hero-actions')
      const heroBottom = find<HTMLElement>('.hero-bottom')
      const categoryGrid = find<HTMLElement>('.category-feature-grid')
      const categoryCards = [...root.querySelectorAll<HTMLElement>('.category-feature')]
      const pin = story.querySelector<HTMLElement>('.signature-pin')
      const device = story.querySelector<HTMLElement>('.signature-device')
      const glow = story.querySelector<HTMLElement>('.signature-glow')
      const orbit = story.querySelector<HTMLElement>('.signature-orbit')
      const campaign = find<HTMLElement>('.campaign-grid')
      const campaignImage = campaign?.querySelector<HTMLElement>('.campaign-main img')
      const campaignCopy = campaign?.querySelector<HTMLElement>('.campaign-content')
      const campaignTiles = campaign ? [...campaign.querySelectorAll<HTMLElement>('.campaign-tile')] : []
      const journal = find<HTMLElement>('.journal-grid')

      chapters.forEach((chapter) => chapter.setAttribute('aria-hidden', 'false'))
      setActiveChapter(0)
      let chapterObserver: IntersectionObserver | undefined
      if (!desktop) {
        const intersecting = new Map<HTMLElement, boolean>()
        chapterObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => intersecting.set(entry.target as HTMLElement, entry.isIntersecting))
          const center = window.innerHeight / 2
          const nearest = chapters
            .filter((chapter) => intersecting.get(chapter))
            .sort((a, b) => Math.abs(a.getBoundingClientRect().top + a.offsetHeight / 2 - center) - Math.abs(b.getBoundingClientRect().top + b.offsetHeight / 2 - center))[0]
          if (nearest) setActiveChapter(Number(nearest.dataset.storyStep))
        }, { rootMargin: '-38% 0px -38% 0px' })
        chapters.forEach((chapter) => chapterObserver?.observe(chapter))
      }
      if (reduceMotion) {
        return () => chapterObserver?.disconnect()
      }

      const intro = gsap.timeline()
      if (heroMedia && heroImage) {
        intro.fromTo(heroMedia, { clipPath: 'inset(4% 2% 0% 2%)', autoAlpha: 0.72 }, {
          clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, duration: motionTokens.duration.cinematic,
          ease: motionTokens.ease.editorial, clearProps: 'clipPath,opacity,visibility',
        }, 0)
        if (hero) gsap.fromTo(heroImage, { scale: 1.025 }, {
          scale: 1.085, yPercent: 6, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: motionTokens.duration.scrub },
        })
      }
      if (heroEyebrow) intro.from(heroEyebrow, { y: 12, autoAlpha: 0, duration: 0.46, ease: motionTokens.ease.settle }, 0.12)
      if (heroLines.length) intro.from(heroLines, { yPercent: 112, autoAlpha: 0, duration: 0.86, stagger: motionTokens.stagger.editorial, ease: motionTokens.ease.editorial }, 0.18)
      if (heroBody) intro.from(heroBody, { y: 10, autoAlpha: 0, duration: 0.5, ease: motionTokens.ease.settle }, 0.63)
      if (heroActions) intro.from(heroActions, { y: 12, autoAlpha: 0, duration: 0.52, ease: motionTokens.ease.settle }, 0.76)
      if (heroBottom) intro.from(heroBottom, { autoAlpha: 0, duration: 0.42, ease: motionTokens.ease.soft }, 0.95)

      if (categoryGrid && categoryCards.length) {
        gsap.fromTo(categoryCards, { y: 22, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: motionTokens.duration.reveal, stagger: motionTokens.stagger.editorial,
          ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
          scrollTrigger: { trigger: categoryGrid, start: 'top 78%', once: true },
        })
      }

      if (desktop && pin && device && glow && orbit && chapters.length) {
        const firstChapter = chapters[0]!
        const secondChapter = chapters[1]
        const thirdChapter = chapters[2]
        story.classList.add('signature-story-desktop')
        activeChapter = -1
        setActiveChapter(0)
        gsap.set(chapters, { autoAlpha: 0, y: 22 })
        gsap.set(firstChapter, { autoAlpha: 1, y: 0 })
        let current = 0
        const storyTimeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: story,
            pin,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 2.35)}`,
            scrub: motionTokens.duration.scrub,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (trigger) => {
              const next = Math.min(chapters.length - 1, Math.floor(trigger.progress * chapters.length))
              if (next !== current) {
                current = next
                setActiveChapter(next)
              }
            },
          },
        })
        storyTimeline.addLabel('chapter-0', 0)
        storyTimeline.to(device, { rotationY: -13, rotationX: 3, rotation: -2, scale: 0.91, xPercent: 3, duration: 0.78 }, 0.08)
        storyTimeline.to(glow, { scale: 1.22, xPercent: 13, yPercent: -8, opacity: 0.31, duration: 0.8 }, 0.08)
        storyTimeline.to(orbit, { rotation: 18, scale: 1.04, duration: 0.8 }, 0.08)
        storyTimeline.to(firstChapter, { autoAlpha: 0, y: -16, duration: 0.28, ease: motionTokens.ease.settle }, 0.76)
        if (secondChapter) storyTimeline.fromTo(secondChapter, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.34, ease: motionTokens.ease.editorial, immediateRender: false }, 0.9)
        storyTimeline.addLabel('chapter-1', 1)
        storyTimeline.to(device, { rotationY: 10, rotationX: -2, rotation: 2, scale: 0.94, xPercent: -3, duration: 0.82 }, 1.02)
        storyTimeline.to(glow, { scale: 1.42, xPercent: -12, yPercent: 8, opacity: 0.22, duration: 0.82 }, 1.02)
        storyTimeline.to(orbit, { rotation: 43, scale: 0.96, duration: 0.82 }, 1.02)
        if (secondChapter) storyTimeline.to(secondChapter, { autoAlpha: 0, y: -16, duration: 0.28, ease: motionTokens.ease.settle }, 1.77)
        if (thirdChapter) storyTimeline.fromTo(thirdChapter, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.34, ease: motionTokens.ease.editorial, immediateRender: false }, 1.91)
        storyTimeline.addLabel('chapter-2', 2)
        storyTimeline.to(device, { rotationY: 0, rotationX: 0, rotation: 0, scale: 1.01, xPercent: 0, duration: 0.76 }, 2.04)
        storyTimeline.to(glow, { scale: 1.12, xPercent: 0, yPercent: 0, opacity: 0.42, duration: 0.76 }, 2.04)
        storyTimeline.to(orbit, { rotation: 60, scale: 1.02, duration: 0.76 }, 2.04)
      } else {
        if (device) gsap.fromTo(device, { scale: 0.97, rotation: -1 }, {
          scale: 1, rotation: 0, ease: 'none',
          scrollTrigger: { trigger: story, start: 'top 88%', end: 'top 28%', scrub: 0.4 },
        })
        chapters.forEach((chapter) => {
          const chapterReveal = gsap.timeline({
            scrollTrigger: {
              trigger: chapter,
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          })
          chapterReveal.fromTo(chapter, { y: 15, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.38, ease: motionTokens.ease.settle,
          }).fromTo(chapter.children, { y: 10, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.38, stagger: 0.055,
            ease: motionTokens.ease.editorial, clearProps: 'transform,visibility',
          }, 0.07)
        })
      }

      if (campaign && campaignImage) {
        gsap.fromTo(campaignImage,
          desktop ? { clipPath: 'inset(0% 8% 0% 8% round 1px)', scale: 1.08, yPercent: 2 } : { scale: 1.045, yPercent: 1 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 1px)', scale: 1, yPercent: 0, ease: 'none',
            scrollTrigger: { trigger: campaign, start: 'top 82%', end: 'top 20%', scrub: 0.52 },
          },
        )
        if (campaignCopy) gsap.fromTo(campaignCopy, { y: 26, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, ease: motionTokens.ease.editorial,
          scrollTrigger: { trigger: campaign, start: 'top 76%', end: 'top 34%', scrub: 0.45 },
        })
        if (campaignTiles.length) gsap.fromTo(campaignTiles, { y: 24, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: motionTokens.duration.reveal, stagger: motionTokens.stagger.editorial,
          ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
          scrollTrigger: { trigger: campaignTiles[0], start: 'top 82%', once: true },
        })
      }

      if (journal) {
        gsap.fromTo(journal.children, { y: 18, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 0.62, stagger: 0.07, ease: motionTokens.ease.settle,
          clearProps: 'transform,visibility', scrollTrigger: { trigger: journal, start: 'top 82%', once: true },
        })
      }
      return () => {
        chapterObserver?.disconnect()
        if (story.classList.contains('signature-story-desktop')) story.classList.remove('signature-story-desktop')
      }
    }, root)

    let active = true
    const refresh = () => { if (active) ScrollTrigger.refresh() }
    const frame = requestAnimationFrame(refresh)
    void document.fonts.ready.then(refresh)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      mm.revert()
    }
  }, [language])

  const arrivals = products.filter((product) => product.fresh || product.bestseller).slice(0, 8)
  return <div className="home-page" ref={homeRef}>
    <section className="hero page-gutter" aria-labelledby="hero-title">
      <div className="hero-media"><picture><source media="(max-width: 760px)" srcSet={asset('assets/hero-noxera-mobile.webp')} /><img src={asset('assets/hero-noxera.webp')} alt="" width="1672" height="941" fetchPriority="high" decoding="async" /></picture></div>
      <div className="hero-shade" />
      <div className="hero-content">
        <span className="eyebrow">THE NOXERA EDIT / 06</span>
        <h1 id="hero-title">
          {language === 'fa' ? <><span className="hero-title-line"><span className="hero-title-line-inner">انتخابی</span></span><span className="hero-title-line"><span className="hero-title-line-inner"><em>فراتر از</em></span></span><span className="hero-title-line"><span className="hero-title-line-inner">روزمره.</span></span></> : <><span className="hero-title-line"><span className="hero-title-line-inner">Make room</span></span><span className="hero-title-line"><span className="hero-title-line-inner">for <em>better</em></span></span><span className="hero-title-line"><span className="hero-title-line-inner">everyday.</span></span></>}
        </h1>
        <p>{language === 'fa' ? 'فناوری‌هایی که خوب انتخاب شده‌اند، هر روز را بهتر می‌کنند.' : 'Thoughtfully chosen technology makes more of every day.'}</p>
        <div className="hero-actions"><Link className="button button-primary" to="/products">{t(language, 'shop')}<DirectionArrow lang={language} diagonal /></Link><Link className="hero-secondary-link" to="/about">{language === 'fa' ? 'جهان نُکسرا' : 'The Noxera point of view'}<span>{language === 'fa' ? <ArrowUpLeft size={15} /> : <ArrowUpRight size={15} />}</span></Link></div>
      </div>
      <div className="hero-bottom"><span>01 — 04</span><span className="hero-scroll"><ArrowDown size={14} />{language === 'fa' ? 'برای کشف بیشتر' : 'Scroll to discover'}</span><span className="hero-coordinate">35°41′N&nbsp; 51°25′E</span></div>
    </section>

    <section className="home-categories page-gutter content-section">
      <SectionHeading eyebrow={language === 'fa' ? 'با علاقه‌تان شروع کنید' : 'FIND YOUR NEXT'} title={language === 'fa' ? 'در چه دنیایی هستید؟' : 'What are you into?'} link={t(language, 'all')} to="/products" />
      <div className="category-feature-grid">
        {categories.slice(0, 6).map((category, index) => <div key={category.id} className={`category-feature category-feature-${index + 1}`}>
          <Link to={`/category/${category.id}`}><img src={category.image} alt="" loading="lazy" /><span className="category-copy"><span className="eyebrow">0{index + 1} / NOXERA</span><strong>{language === 'fa' ? category.fa : category.en}</strong><small>{language === 'fa' ? category.descriptionFa : category.descriptionEn}</small></span><span className="category-arrow"><CircleArrowOutUpRight size={20} /></span></Link>
        </div>)}
      </div>
    </section>

    <section className="signature-story" ref={storyRef} aria-label={language === 'fa' ? 'داستان محصول' : 'Product story'}>
      <div className="signature-pin page-gutter">
        <div className="signature-art">
          <div className="signature-glow" />
          <div className="signature-orbit" aria-hidden="true"><span /><span /></div>
          <img className="signature-device" src={featured.image} alt={productName(language, featured)} loading="lazy" />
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
                const desktop = window.matchMedia('(min-width: 960px) and (hover: hover) and (pointer: fine)').matches
                if (desktop && !reduceMotion) {
                  const start = window.scrollY + section.getBoundingClientRect().top
                  window.scrollTo({ top: start + window.innerHeight * 2.35 * chapterIndex / (steps.length - 1), behavior: 'smooth' })
                } else chapter.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'center' })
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
      <SectionHeading eyebrow="NOXERA JOURNAL" title={language === 'fa' ? 'فناوری، با نگاه انسانی' : 'A closer look at technology'} link={language === 'fa' ? 'همه داستان‌ها' : 'The journal'} to="/about" />
      <div className="journal-grid">
        <Link className="journal-lead" to="/about"><img src={asset('assets/products/laptop.webp')} alt="" loading="lazy" /><div><span className="eyebrow">GUIDE / 04 MIN</span><h3>{language === 'fa' ? 'یک انتخاب خوب، از کجا شروع می‌شود؟' : 'Where does a good choice begin?'}</h3><p>{language === 'fa' ? 'چند پرسش کوچک که کمک می‌کنند محصولی مناسب زندگی واقعی‌تان پیدا کنید.' : 'A few small questions that can lead you to the right fit for real life.'}</p><span className="journal-more">{t(language, 'readMore')} <DirectionArrow lang={language} /></span></div></Link>
        <Link className="journal-list-item" to="/category/wearables"><span>01</span><div><span className="eyebrow">FIELD NOTES / 06 MIN</span><h3>{language === 'fa' ? 'داده‌های روزانه، بدون فشار برای بیشتر بودن' : 'Everyday data without the pressure to do more'}</h3></div><DirectionArrow lang={language} /></Link>
        <Link className="journal-list-item" to="/category/audio"><span>02</span><div><span className="eyebrow">OBJECTS / 03 MIN</span><h3>{language === 'fa' ? 'چطور هدفون مناسب گوش و روزمان را پیدا کنیم؟' : 'Finding headphones for your ears and your day'}</h3></div><DirectionArrow lang={language} /></Link>
        <Link className="journal-list-item" to="/category/charging"><span>03</span><div><span className="eyebrow">PRACTICE / 05 MIN</span><h3>{language === 'fa' ? 'میزی مرتب‌تر، ذهنی آسوده‌تر' : 'A clearer desk and a calmer mind'}</h3></div><DirectionArrow lang={language} /></Link>
      </div>
    </section>

    <section className="home-newsletter page-gutter"><div><span className="eyebrow">NOXERA LETTER / VOL. 01</span><h2>{language === 'fa' ? <>نامه‌ای کوتاه<br />برای انتخاب بهتر.</> : <>A note for<br />better choices.</>}</h2><p>{language === 'fa' ? 'راهنماهای کاربردی و انتخاب‌های تازه؛ هر وقت حرفی برای گفتن داشته باشیم.' : 'Useful guides and considered new arrivals, whenever there is something to say.'}</p></div><form onSubmit={(event) => { event.preventDefault(); if (newsletterEmail.includes('@')) setNewsletterDone(true) }}><label htmlFor="home-email">{t(language, 'email')}</label><div><input id="home-email" type="email" placeholder={language === 'fa' ? 'you@example.com' : 'you@example.com'} value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} required /><button type="submit">{newsletterDone ? '✓' : (language === 'fa' ? 'عضویت' : 'Join')} <DirectionArrow lang={language} /></button></div>{newsletterDone && <span className="newsletter-success">{language === 'fa' ? 'ثبت نمایشی انجام شد؛ ایمیلی ارسال نشده.' : 'Demo signup saved locally; no email was sent.'}</span>}</form></section>
    <div className="signature-proxy" aria-hidden="true"><Camera size={15} /></div>
  </div>
}
