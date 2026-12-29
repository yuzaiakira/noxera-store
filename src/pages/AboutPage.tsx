import { useRef } from 'react'
import { ArrowDown, Eye, HeartHandshake, Layers, ScanSearch, Sparkles, Stamp } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { categories } from '../data/catalog'
import { asset } from '../assets'
import { t } from '../i18n'
import { motionTokens } from '../motion'
import { useStore } from '../store'
import { Breadcrumb, DirectionArrow, SectionHeading, TextLink } from '../components/ui'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function AboutPage() {
  const language = useStore((s) => s.language)
  const pageRef = useRef<HTMLDivElement>(null)
  const fa = language === 'fa'

  const values = fa ? [
    { icon: Layers, title: 'کمتر، بهتر', copy: 'به‌جای شلوغ‌کردن انتخاب‌ها، محصولاتی را کنار هم می‌گذاریم که دلیل خوبی برای حضورشان دارند.' },
    { icon: Eye, title: 'شفاف و روشن', copy: 'مشخصات، قیمت و محدودیت‌ها باید همان‌جایی باشند که به آن‌ها نیاز دارید.' },
    { icon: HeartHandshake, title: 'انسان در مرکز', copy: 'فناوری وقتی ارزش دارد که به روز واقعی شما خدمت کند؛ نه این‌که از شما بیشتر بخواهد.' },
  ] : [
    { icon: Layers, title: 'Fewer, better', copy: 'We bring together pieces with a good reason to be here, instead of making the choice feel endless.' },
    { icon: Eye, title: 'Clear by design', copy: 'Specifications, prices and limitations should be where you need them, in plain language.' },
    { icon: HeartHandshake, title: 'People first', copy: 'Technology matters when it serves your actual day, instead of asking more of you.' },
  ]

  const metrics = fa ? [
    { value: 10, suffix: '', label: 'دسته منتخب', hint: 'از موبایل تا خانه هوشمند' },
    { value: 7, suffix: '', label: 'روز بازگشت نمونه', hint: 'با بسته‌بندی سالم' },
    { value: 31, suffix: '', label: 'شهر پوشش نمایشی', hint: 'ارسال سراسری در تجربه واقعی' },
    { value: 100, suffix: '٪', label: 'مشخصات خوانا', hint: 'قیمت و محدودیت، بدون متن ریز' },
  ] : [
    { value: 10, suffix: '', label: 'Curated categories', hint: 'From phones to smart home' },
    { value: 7, suffix: '', label: 'Sample return days', hint: 'With intact packaging' },
    { value: 31, suffix: '', label: 'Demo coverage cities', hint: 'Nationwide in a real service' },
    { value: 100, suffix: '%', label: 'Readable specs', hint: 'Price and limits, in plain sight' },
  ]

  const steps = fa ? [
    { icon: ScanSearch, title: 'گزینش دقیق', copy: 'هر کالا باید دلیلی روشن برای بودن در مجموعه داشته باشد.' },
    { icon: Stamp, title: 'بررسی جزئیات', copy: 'مشخصات، محدودیت و کاربرد واقعی قبل از نمایش مرور می‌شود.' },
    { icon: Sparkles, title: 'ارائه شفاف', copy: 'قیمت، موجودی نمونه و تفاوت مدل‌ها بدون حاشیه گفته می‌شود.' },
    { icon: HeartHandshake, title: 'همراهی بعد از انتخاب', copy: 'مسیر ارسال، بازگشت و پرسش‌ها باید همان‌قدر روشن بماند.' },
  ] : [
    { icon: ScanSearch, title: 'Careful selection', copy: 'Every piece needs a clear reason to be in the collection.' },
    { icon: Stamp, title: 'Detail review', copy: 'Specs, limits and real use are checked before anything is shown.' },
    { icon: Sparkles, title: 'Clear presentation', copy: 'Price, sample stock and model differences are stated without clutter.' },
    { icon: HeartHandshake, title: 'Support after choosing', copy: 'Delivery, returns and questions should stay just as clear.' },
  ]

  const notes = fa
    ? ['انتخاب آگاهانه', 'مشخصات خوانا', 'قیمت روشن', 'طراحی آرام', 'بدون شلوغی اضافه', 'همراهی محترمانه']
    : ['Considered choice', 'Readable specs', 'Clear pricing', 'Quiet design', 'No extra noise', 'Respectful support']
  const loopedNotes = Array.from({ length: 12 }, () => notes).flat()

  useGSAP(() => {
    const root = pageRef.current
    if (!root) return

    const mm = gsap.matchMedia()
    mm.add({
      desktop: '(min-width: 960px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, ({ conditions }) => {
      const { desktop, reduceMotion } = conditions as { desktop: boolean; reduceMotion: boolean }
      const hero = root.querySelector<HTMLElement>('.about-hero')
      const heroImage = root.querySelector<HTMLImageElement>('.about-hero-art img')
      const heroShade = root.querySelector<HTMLElement>('.about-hero-shade')
      const heroCopy = root.querySelector<HTMLElement>('.about-hero-copy')
      const heroLines = [...root.querySelectorAll<HTMLElement>('.about-hero .about-title-line-inner')]
      const heroMeta = [...root.querySelectorAll<HTMLElement>('.about-hero-meta > *')]
      const counters = [...root.querySelectorAll<HTMLElement>('[data-count]')]

      if (reduceMotion) {
        counters.forEach((node) => {
          node.textContent = `${node.dataset.count ?? ''}${node.dataset.suffix ?? ''}`
        })
        return
      }

      const intro = gsap.timeline({ defaults: { ease: motionTokens.ease.editorial } })
      if (hero) {
        intro.fromTo(hero, { clipPath: 'inset(6% 3% 6% 3%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: motionTokens.duration.cinematic, clearProps: 'clipPath',
        }, 0)
      }
      if (heroShade) intro.fromTo(heroShade, { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.8 }, 0)
      if (heroCopy) intro.from(heroCopy.querySelector('.eyebrow'), { y: 14, autoAlpha: 0, duration: 0.5, ease: motionTokens.ease.settle }, 0.18)
      if (heroLines.length) intro.from(heroLines, { yPercent: 118, autoAlpha: 0, duration: 0.9, stagger: motionTokens.stagger.editorial }, 0.24)
      if (heroCopy) {
        intro.from(heroCopy.querySelector('p'), { y: 16, autoAlpha: 0, duration: 0.55, ease: motionTokens.ease.settle }, 0.62)
        intro.from(heroCopy.querySelector('.about-hero-actions'), { y: 16, autoAlpha: 0, duration: 0.55, ease: motionTokens.ease.settle }, 0.74)
      }
      if (heroMeta.length) intro.from(heroMeta, { y: 12, autoAlpha: 0, duration: 0.45, stagger: 0.08, ease: motionTokens.ease.soft }, 0.82)

      if (hero && heroImage) {
        gsap.fromTo(heroImage, { yPercent: 0 }, {
          yPercent: desktop ? 7 : 3, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: motionTokens.duration.scrub },
        })
      }

      const reveal = (selector: string, trigger: string, vars: gsap.TweenVars = {}) => {
        const items = root.querySelectorAll<HTMLElement>(selector)
        if (!items.length) return
        gsap.fromTo(items, { y: 28, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: motionTokens.duration.reveal, stagger: motionTokens.stagger.editorial,
          ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
          scrollTrigger: { trigger, start: 'top 82%', once: true },
          ...vars,
        })
      }

      reveal('.about-metric', '.about-metrics')
      reveal('.about-statement > *', '.about-statement')
      reveal('.about-value', '.about-values-list')
      reveal('.about-step', '.about-process-list')
      reveal('.about-category-card', '.about-category-grid')
      reveal('.about-closing > *', '.about-closing')

      counters.forEach((node) => {
        const end = Number(node.dataset.count ?? 0)
        const suffix = node.dataset.suffix ?? ''
        const state = { value: 0 }
        node.textContent = `0${suffix}`
        gsap.to(state, {
          value: end, duration: 1.15, ease: 'power2.out',
          scrollTrigger: { trigger: node, start: 'top 88%', once: true },
          onUpdate: () => { node.textContent = `${Math.round(state.value)}${suffix}` },
        })
      })

      const notesTrack = root.querySelector<HTMLElement>('.about-notes-track')
      if (notesTrack) {
        const loopWidth = notesTrack.scrollWidth / 2
        gsap.to(notesTrack, { xPercent: -50, duration: Math.max(24, loopWidth / 36), ease: 'none', repeat: -1 })
      }

      return () => {
        counters.forEach((node) => {
          node.textContent = `${node.dataset.count ?? ''}${node.dataset.suffix ?? ''}`
        })
      }
    }, root)

    const refresh = () => ScrollTrigger.refresh()
    const frame = requestAnimationFrame(refresh)
    void document.fonts.ready.then(refresh)
    return () => {
      cancelAnimationFrame(frame)
      mm.revert()
    }
  }, { scope: pageRef, dependencies: [language], revertOnUpdate: true })

  return (
    <div className="about-page" ref={pageRef}>
      <div className="page-gutter">
        <Breadcrumb items={[{ label: t(language, 'about') }]} />
      </div>

      <section className="about-hero" aria-labelledby="about-hero-title">
        <picture className="about-hero-art">
          <source media="(max-width: 760px)" srcSet={asset('assets/hero-noxera-mobile.webp')} />
          <img src={asset('assets/hero-noxera.webp')} alt="" width="1672" height="941" fetchPriority="high" decoding="async" />
        </picture>
        <div className="about-hero-shade" />
        <div className="about-hero-frame" aria-hidden="true">
          <span /><span /><span /><span />
        </div>
        <div className="about-hero-copy">
          <span className="eyebrow">NOXERA / A POINT OF VIEW</span>
          <h1 id="about-hero-title">
            {fa ? (
              <>
                <span className="about-title-line"><span className="about-title-line-inner">خوب انتخاب کن.</span></span>
                <span className="about-title-line"><span className="about-title-line-inner"><em>با خیال راحت.</em></span></span>
              </>
            ) : (
              <>
                <span className="about-title-line"><span className="about-title-line-inner">Choose with care.</span></span>
                <span className="about-title-line"><span className="about-title-line-inner"><em>Live with ease.</em></span></span>
              </>
            )}
          </h1>
          <p>
            {fa
              ? 'نُکسرا برای وقت‌هایی ساخته شده که می‌خواهید انتخابی آگاهانه داشته باشید؛ ساده، دقیق و متناسب با زندگی واقعی.'
              : 'Noxera is for the moments when you want to choose with care: clearly, thoughtfully, and for the life you actually live.'}
          </p>
          <div className="about-hero-actions">
            <Link className="button button-primary" to="/products">{t(language, 'shop')}<DirectionArrow lang={language} diagonal /></Link>
            <Link className="button button-outline" to="/contact">{t(language, 'contact')}</Link>
          </div>
        </div>
        <div className="about-hero-meta">
          <span className="about-coordinate">35°41′N / TEHRAN</span>
          <span className="about-hero-scroll"><ArrowDown size={14} />{fa ? 'برای دیدن نگاه ما' : 'See the point of view'}</span>
          <span className="about-hero-index">01 — 05</span>
        </div>
      </section>

      <section className="about-metrics page-gutter" aria-label={fa ? 'نگاه نُکسرا در چند عدد' : 'Noxera in a few figures'}>
        {metrics.map((metric, index) => (
          <article className="about-metric" key={metric.label}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <b data-count={metric.value} data-suffix={metric.suffix}>{metric.value}{metric.suffix}</b>
            <strong>{metric.label}</strong>
            <small>{metric.hint}</small>
          </article>
        ))}
      </section>

      <section className="about-statement page-gutter">
        <span className="eyebrow">OUR IDEA / 01</span>
        <h2>
          {fa ? (
            <>
              <span className="about-title-line">محصول خوب،</span>
              <span className="about-title-line"><em>فضا باز می‌کند.</em></span>
            </>
          ) : (
            <>
              <span className="about-title-line">The right object</span>
              <span className="about-title-line"><em>makes more room.</em></span>
            </>
          )}
        </h2>
        <div>
          <blockquote>
            {fa ? 'انتخاب خوب باید بعد از خرید هم آرام به‌نظر برسد.' : 'A good choice should still feel calm after it comes home.'}
          </blockquote>
          <p>{fa ? 'در جهانی با گزینه‌های بی‌پایان، ما به انتخاب‌هایی باور داریم که بعد از خرید هم درست به‌نظر می‌رسند. هر محصول باید تجربه‌ای ساده‌تر، کاری روان‌تر یا لحظه‌ای لذت‌بخش‌تر به روز شما اضافه کند.' : 'In a world of endless options, we believe in choices that still feel right after you take them home. Each product should make a task easier, a moment calmer or a part of your day more enjoyable.'}</p>
          <p>{fa ? 'این فروشگاه تجربه‌ای نمایشی از همان نگاه است؛ مجموعه‌ای نمونه برای نشان‌دادن این‌که خرید فناوری می‌تواند روشن، محترمانه و بی‌دردسر باشد.' : 'This storefront is a demonstration of that point of view: a sample collection showing how buying technology can feel clear, considered and unhurried.'}</p>
          <TextLink to="/products">{t(language, 'shop')}</TextLink>
        </div>
      </section>

      <div className="about-notes" aria-hidden="true">
        <div className="about-notes-track">
          {loopedNotes.map((note, index) => <span key={`${note}-${index}`}>{note}</span>)}
        </div>
      </div>

      <section className="about-values page-gutter">
        <SectionHeading eyebrow="THE NOXERA PRINCIPLES" title={fa ? 'سه اصل، یک تجربه بهتر.' : 'Three principles. A better experience.'} />
        <div className="about-values-list">
          {values.map((value, index) => {
            const Icon = value.icon
            return (
              <article className="about-value" key={value.title}>
                <span>0{index + 1}</span>
                <i><Icon size={18} /></i>
                <h3>{value.title}</h3>
                <p>{value.copy}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="about-process page-gutter">
        <div className="about-process-intro">
          <span className="eyebrow">HOW WE CHOOSE / 02</span>
          <h2>{fa ? 'از گزینش تا همراهی.' : 'From selection to support.'}</h2>
          <p>{fa ? 'مسیر کوتاهی که هر محصول قبل از رسیدن به ویترین طی می‌کند.' : 'The short path every piece takes before it reaches the collection.'}</p>
        </div>
        <div className="about-process-list">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <article className="about-step" key={step.title}>
                <span>0{index + 1}</span>
                <i><Icon size={18} /></i>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="about-categories page-gutter">
        <div>
          <span className="eyebrow">A THOUGHTFUL COLLECTION</span>
          <h2>{fa ? 'هر روز، چیزی برای کشف.' : 'Something to discover, every day.'}</h2>
          <p>{fa ? 'از ابزارهای کوچک روزانه تا فناوری‌هایی که مسیرهای تازه باز می‌کنند.' : 'From the useful things you reach for each day to technology that opens a new path.'}</p>
        </div>
        <div className="about-category-grid">
          {categories.slice(0, 6).map((cat, index) => (
            <Link className="about-category-card" key={cat.id} to={`/category/${cat.id}`}>
              <img src={cat.image} alt="" loading="lazy" />
              <span>0{index + 1}</span>
              <b>{fa ? cat.fa : cat.en}</b>
              <small>{fa ? cat.descriptionFa : cat.descriptionEn}</small>
              <DirectionArrow lang={language} diagonal />
            </Link>
          ))}
        </div>
      </section>

      <section className="about-closing page-gutter">
        <div>
          <span className="eyebrow">A GOOD PLACE TO BEGIN</span>
          <h2>{fa ? 'پیدا کنیم چه چیزی به کار شما می‌آید.' : 'Let’s find what works for you.'}</h2>
          <p>{fa ? 'اگر برای انتخاب محصول یا مسیر خرید نمایشی پرسشی دارید، گفت‌وگو را از همین‌جا شروع کنیم.' : 'If you have a question about a product or the demo shopping path, we can start the conversation here.'}</p>
        </div>
        <div className="about-closing-actions">
          <Link className="button button-primary" to="/contact">{t(language, 'contact')}<DirectionArrow lang={language} diagonal /></Link>
          <Link className="button button-outline" to="/faq">{t(language, 'faq')}</Link>
        </div>
      </section>
    </div>
  )
}
