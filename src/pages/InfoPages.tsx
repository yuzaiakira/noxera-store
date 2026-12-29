import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowUpRight, Check, ChevronDown, Mail, MapPin, MessageCircle, PackageCheck, Phone, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { t } from '../i18n'
import { motionTokens } from '../motion'
import { useStore } from '../store'
import { Breadcrumb, Button, DirectionArrow, PageHeading, TextLink } from '../components/ui'
import { AboutPage } from './AboutPage'

gsap.registerPlugin(useGSAP)

type InfoMode = 'about'|'contact'|'faq'|'shipping'|'terms'|'privacy'|'not-found'
export default function InfoPages({ mode }: { mode: InfoMode }) {
  const language = useStore((s) => s.language)
  if (mode === 'about') return <AboutPage />
  if (mode === 'contact') return <ContactPage />
  if (mode === 'faq') return <FaqPage />
  if (mode === 'shipping') return <ShippingPage />
  if (mode === 'terms') return <DocumentPage type="terms" />
  if (mode === 'privacy') return <DocumentPage type="privacy" />
  return <NotFoundPage language={language} />
}

function TopicSelect({ label, value, placeholder, options, onChange }: { label: string; value: string; placeholder: string; options: string[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={`contact-topic${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="contact-topic-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{value || placeholder}</span>
        <ChevronDown size={15} />
      </button>
      {open && (
        <ul className="contact-topic-menu" id={listId} role="listbox" aria-label={label}>
          {options.map((option) => (
            <li key={option} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={option === value}
                onClick={() => { onChange(option); setOpen(false) }}
              >
                {option}
                {option === value && <Check size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ContactPage() {
  const language = useStore((s) => s.language)
  const pageRef = useRef<HTMLDivElement>(null)
  const fa = language === 'fa'
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)
  const topics = fa ? ['مشاوره خرید', 'سفارش نمایشی', 'همکاری', 'سایر'] : ['Product advice', 'Demo order', 'Partnership', 'Something else']
  const channels = fa ? [
    { href: 'mailto:hello@noxera.example', icon: Mail, index: '01', title: 'hello@noxera.example', hint: 'پاسخ‌گویی در روزهای کاری', external: true },
    { href: 'tel:+982191003344', icon: Phone, index: '02', title: '+98 21 9100 3344', hint: 'شنبه تا چهارشنبه · ۹ تا ۱۷', ltr: true, external: true },
    { icon: MapPin, index: '03', title: 'تهران، ایران', hint: 'پاسخ‌گویی آنلاین در سراسر ایران' },
  ] : [
    { href: 'mailto:hello@noxera.example', icon: Mail, index: '01', title: 'hello@noxera.example', hint: 'Replies on business days', external: true },
    { href: 'tel:+982191003344', icon: Phone, index: '02', title: '+98 21 9100 3344', hint: 'Sat–Wed · 09:00–17:00', ltr: true, external: true },
    { icon: MapPin, index: '03', title: 'Tehran, Iran', hint: 'Online support across Iran' },
  ]

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (form.name.trim().length < 3) next.name = fa ? 'نام را کامل وارد کنید.' : 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = fa ? 'ایمیل معتبر وارد کنید.' : 'Enter a valid email.'
    if (form.message.trim().length < 12) next.message = fa ? 'پیام کمی کوتاه است.' : 'Add a little more detail.'
    setErrors(next)
    if (!Object.keys(next).length) setSent(true)
  }

  useGSAP(() => {
    const root = pageRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      const { reduceMotion } = conditions as { reduceMotion: boolean }
      if (reduceMotion) return
      const intro = gsap.timeline({ defaults: { ease: motionTokens.ease.editorial } })
      intro.from('.contact-hero-frame span', { autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: motionTokens.ease.soft }, 0)
      intro.from('.contact-hero .eyebrow, .contact-hero h1, .contact-hero p, .contact-hero-meta > *', {
        y: 18, autoAlpha: 0, duration: 0.7, stagger: motionTokens.stagger.editorial, ease: motionTokens.ease.settle,
      }, 0.08)
      intro.from('.contact-channel, .contact-demo-card, .contact-help-link', {
        y: 22, autoAlpha: 0, duration: motionTokens.duration.reveal, stagger: 0.07, ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
      }, 0.22)
      intro.from('.contact-form-card', {
        y: 26, autoAlpha: 0, duration: 0.78, ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
      }, 0.28)
    }, root)
    return () => mm.revert()
  }, { scope: pageRef, dependencies: [language], revertOnUpdate: true })

  return (
    <div className="info-page contact-page page-gutter" ref={pageRef}>
      <Breadcrumb items={[{ label: t(language, 'contact') }]} />

      <section className="contact-hero" aria-labelledby="contact-hero-title">
        <div className="contact-hero-frame" aria-hidden="true"><span /><span /><span /><span /></div>
        <span className="eyebrow">WE’RE HERE TO HELP</span>
        <h1 id="contact-hero-title">{fa ? 'گفت‌وگو را شروع کنیم.' : 'Let’s start a conversation.'}</h1>
        <p>{fa ? 'برای انتخاب محصول، پیگیری سفارش نمایشی یا هر پرسش دیگری پیام بگذارید.' : 'Ask us about a product, a demo order or anything else on your mind.'}</p>
        <div className="contact-hero-meta">
          <span>{fa ? 'پاسخ در روزهای کاری' : 'Replies on business days'}</span>
          <span>{fa ? 'شنبه تا چهارشنبه · ۹ تا ۱۷' : 'Sat–Wed · 09:00–17:00'}</span>
          <span>TEHRAN / IRAN</span>
        </div>
      </section>

      <div className="contact-layout">
        <div className="contact-options">
          <span className="eyebrow">A HUMAN ANSWER</span>
          <h2>{fa ? 'یک راه ساده برای رسیدن به ما.' : 'A few ways to reach us.'}</h2>
          <div className="contact-channel-list">
            {channels.map((channel) => {
              const Icon = channel.icon
              const body = (
                <>
                  <i><Icon size={18} /></i>
                  <span>
                    <small>{channel.index}</small>
                    <b dir={channel.ltr ? 'ltr' : undefined}>{channel.title}</b>
                    <em>{channel.hint}</em>
                  </span>
                  {channel.external && <ArrowUpRight size={15} />}
                </>
              )
              return channel.href
                ? <a className="contact-channel" href={channel.href} key={channel.index}>{body}</a>
                : <div className="contact-channel" key={channel.index}>{body}</div>
            })}
          </div>
          <div className="contact-demo-card">
            <MessageCircle size={18} />
            <p>{fa ? 'این فرم نمایشی است و پیام‌ها به صندوق واقعی ارسال نمی‌شوند.' : 'This is a demo form. Messages are not delivered to a real inbox.'}</p>
          </div>
          <Link className="contact-help-link" to="/faq">
            {fa ? 'پرسش‌های رایج را ببینید' : 'Browse the FAQs'}
            <DirectionArrow lang={language} diagonal />
          </Link>
        </div>

        <div className="contact-form-card">
          {sent ? (
            <div className="contact-confirm">
              <span><Check size={26} /></span>
              <span className="eyebrow">MESSAGE / RECEIVED</span>
              <h2>{fa ? 'پیامتان آماده است.' : 'Message received.'}</h2>
              <p>{fa ? 'در این نسخه نمایشی چیزی ارسال نشد؛ این پیام برای نشان‌دادن جریان فرم است.' : 'Nothing was sent in this demo; this confirmation shows the intended contact flow.'}</p>
              <Button variant="outline" onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }) }}>{fa ? 'پیام دیگری بنویسید' : 'Write another message'}</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <span className="eyebrow">SEND A NOTE / 01</span>
              <h2>{fa ? 'چه کمکی از دست ما برمی‌آید؟' : 'How can we help?'}</h2>
              <label className="form-field">
                <span>{t(language, 'formName')}</span>
                <input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {errors.name && <small className="field-error">{errors.name}</small>}
              </label>
              <label className="form-field">
                <span>{t(language, 'formEmail')}</span>
                <input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                {errors.email && <small className="field-error">{errors.email}</small>}
              </label>
              <div className="form-field">
                <span>{fa ? 'موضوع' : 'Subject'}</span>
                <TopicSelect
                  label={fa ? 'موضوع' : 'Subject'}
                  value={form.subject}
                  placeholder={fa ? 'انتخاب کنید' : 'Choose a topic'}
                  options={topics}
                  onChange={(subject) => setForm({ ...form, subject })}
                />
              </div>
              <label className="form-field">
                <span>{fa ? 'پیام شما' : 'Your message'}</span>
                <textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                {errors.message && <small className="field-error">{errors.message}</small>}
              </label>
              <Button type="submit">{fa ? 'ثبت پیام نمایشی' : 'Submit demo message'}<DirectionArrow lang={language} diagonal /></Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function FaqPage() {
  const language = useStore((s) => s.language)
  const pageRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(0)
  const isFa = language === 'fa'
  const rows = isFa ? [
    ['سفارش‌ها چطور ثبت می‌شوند؟', 'در این نسخه، ثبت سفارش کاملاً نمایشی است و هیچ پرداخت واقعی یا ارسال خودکاری انجام نمی‌شود.'],
    ['قیمت‌ها به چه واحدی هستند؟', 'قیمت‌های فروشگاه فارسی بر اساس تومان نمایش داده می‌شوند. قیمت و تخفیف‌ها نمونه هستند.'],
    ['ارسال به شهرهای دیگر دارید؟', 'در تجربه واقعی، مقصدهای ارسال می‌توانند سراسر ایران را پوشش دهند. در این دموی فرانت‌اند، نشانی ذخیره یا ارسال نمی‌شود.'],
    ['چطور محصول را مقایسه کنم؟', 'نماد مقایسه کنار کارت محصول را انتخاب کنید. می‌توانید تا چهار محصول را در صفحه مقایسه کنار هم ببینید.'],
    ['می‌توانم محصول را بازگردانم؟', 'سیاست نمونه بازگشت تا هفت روز پس از تحویل و با بسته‌بندی سالم را در نظر می‌گیرد؛ اجرای آن در نسخه نمایشی وجود ندارد.'],
    ['اطلاعات حساب یا پرداخت ذخیره می‌شوند؟', 'گذرواژه یا اطلاعات کارت بانکی هرگز در این نمونه ذخیره نمی‌شود. فرم‌های حساب و پرداخت فقط نمایشی‌اند.'],
    ['کد تخفیف چگونه کار می‌کند؟', 'کد NOXERA10 در سبد خرید ده درصد تخفیف آزمایشی روی مبلغ کالاها اعمال می‌کند.'],
    ['چطور با پشتیبانی تماس بگیرم؟', 'از فرم تماس همین سایت استفاده کنید. در این نسخه، پیام فرم به سرویس واقعی فرستاده نمی‌شود.'],
  ] : [
    ['How are orders placed?', 'Orders are simulated in this version. No real payment is taken and nothing is automatically shipped.'],
    ['What currency is used?', 'The Persian storefront uses toman. Prices and discounts are sample data.'],
    ['Do you deliver to other cities?', 'A real service could cover destinations across Iran. In this frontend demo, addresses are not saved or transmitted.'],
    ['How do I compare products?', 'Use the compare icon on a product card. You can view up to four pieces side by side.'],
    ['Can I return a product?', 'The sample policy allows seven days after delivery with the original packaging; this frontend does not process returns.'],
    ['Are account or payment details saved?', 'Passwords and card details are never stored in this demo. Account and checkout forms are simulated.'],
    ['How does the discount code work?', 'NOXERA10 applies a simulated 10% discount to products in your bag.'],
    ['How can I reach support?', 'Use the contact form on this site. In this version, messages are not sent to a live service.'],
  ]

  useGSAP(() => {
    const root = pageRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      const { reduceMotion } = conditions as { reduceMotion: boolean }
      if (reduceMotion) return
      const intro = gsap.timeline({ defaults: { ease: motionTokens.ease.editorial } })
      intro.from('.faq-hero-frame span', { autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: motionTokens.ease.soft }, 0)
      intro.from('.faq-hero .eyebrow, .faq-hero h1, .faq-hero p, .faq-hero-meta > *', {
        y: 18, autoAlpha: 0, duration: 0.7, stagger: motionTokens.stagger.editorial, ease: motionTokens.ease.settle,
      }, 0.08)
      intro.from('.faq-aside, .faq-item', {
        y: 22, autoAlpha: 0, duration: motionTokens.duration.reveal, stagger: 0.05, ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
      }, 0.22)
    }, root)
    return () => mm.revert()
  }, { scope: pageRef, dependencies: [language], revertOnUpdate: true })

  return (
    <div className="info-page faq-page page-gutter" ref={pageRef}>
      <Breadcrumb items={[{ label: t(language, 'faq') }]} />

      <section className="faq-hero" aria-labelledby="faq-hero-title">
        <div className="faq-hero-frame" aria-hidden="true"><span /><span /><span /><span /></div>
        <span className="eyebrow">GOOD QUESTIONS</span>
        <h1 id="faq-hero-title">{isFa ? 'پاسخ‌ها، کوتاه و روشن.' : 'Answers, clearly given.'}</h1>
        <p>{isFa ? 'چند پاسخ درباره انتخاب محصول، سفارش و تجربه نمایشی نُکسرا.' : 'A few answers about products, orders and the Noxera demo experience.'}</p>
        <div className="faq-hero-meta">
          <span>{isFa ? '۸ پرسش پرتکرار' : '8 common questions'}</span>
          <span>{isFa ? 'پاسخ کوتاه و خوانا' : 'Short, readable answers'}</span>
          <span>{isFa ? 'نسخه نمایشی فروشگاه' : 'Demo storefront'}</span>
        </div>
      </section>

      <div className="faq-layout">
        <aside className="faq-aside">
          <span className="eyebrow">FAQ / 01 — 08</span>
          <h2>{isFa ? 'سؤال دیگری دارید؟' : 'Still have a question?'}</h2>
          <p>{isFa ? 'برای پاسخ شخصی‌تر، با ما در تماس باشید یا مسیر ارسال و بازگشت را ببینید.' : 'For a more personal answer, get in touch or review the sample delivery notes.'}</p>
          <Link className="button button-primary" to="/contact">{t(language, 'contact')}<DirectionArrow lang={language} diagonal /></Link>
          <Link className="faq-aside-link" to="/shipping">{t(language, 'shippingInfo')}<DirectionArrow lang={language} diagonal /></Link>
        </aside>
        <div className="faq-list">
          {rows.map(([question, answer], index) => (
            <div className={`faq-item${open === index ? ' faq-open' : ''}`} key={question}>
              <button type="button" onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <b>{question}</b>
                <ChevronDown size={18} />
              </button>
              <AnimatePresence initial={false}>
                {open === index && (
                  <motion.div className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <p>{answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ShippingPage() {
  const language = useStore((s) => s.language)
  const pageRef = useRef<HTMLDivElement>(null)
  const fa = language === 'fa'
  const highlights = fa ? [
    { icon: Truck, index: '01', title: 'ارسال استاندارد', copy: 'تهران: ۱–۲ روز کاری · سایر شهرها: ۲–۴ روز کاری' },
    { icon: PackageCheck, index: '02', title: 'ارسال رایگان', copy: 'برای سفارش‌های بالای ۳۰ میلیون تومان' },
    { icon: ShieldCheck, index: '03', title: 'بازگشت تا ۷ روز', copy: 'با شرایط و بسته‌بندی سالم' },
  ] : [
    { icon: Truck, index: '01', title: 'Standard delivery', copy: 'Tehran: 1–2 business days · Other cities: 2–4 business days' },
    { icon: PackageCheck, index: '02', title: 'Complimentary delivery', copy: 'On sample orders over 30M toman' },
    { icon: ShieldCheck, index: '03', title: 'Seven-day returns', copy: 'When conditions and packaging are met' },
  ]
  const steps = fa ? [
    ['01', 'ثبت درخواست', 'بعد از ثبت، خلاصه سفارش نمایشی در صفحه حساب قابل مشاهده است.'],
    ['02', 'آماده‌سازی', 'زمان آماده‌سازی محصولات در تجربه واقعی، با توجه به موجودی اعلام می‌شود.'],
    ['03', 'ارسال', 'ارسال نمونه در تهران ۱ تا ۲ و سایر شهرها ۲ تا ۴ روز کاری در نظر گرفته شده است.'],
    ['04', 'تحویل و بررسی', 'مهلت هفت‌روزه بازگشت از زمان تحویل کالا و با بسته‌بندی سالم آغاز می‌شود.'],
  ] : [
    ['01', 'Place a request', 'The demo order summary appears in your account after submission.'],
    ['02', 'Preparation', 'Real preparation times would depend on verified stock.'],
    ['03', 'Delivery', 'The sample estimate is 1–2 business days in Tehran and 2–4 elsewhere.'],
    ['04', 'Review and return', 'The sample seven-day return window begins on delivery, with original packaging.'],
  ]
  const terms = fa
    ? ['درخواست بازگشت باید تا هفت روز پس از تحویل ثبت شود.', 'کالا، جعبه و لوازم همراه سالم و کامل باشند.', 'کالاهای مصرفی، فعال‌شده یا آسیب‌دیده مشمول بازگشت نیستند.', 'بررسی و بازپرداخت در تجربه واقعی پس از تأیید وضعیت کالا انجام می‌شود.']
    : ['Submit a return request within seven days of delivery.', 'Keep the product, box and included items complete and in good condition.', 'Activated, consumable or damaged items are not eligible.', 'In a real service, inspection and refund follow approval of the returned item.']

  useGSAP(() => {
    const root = pageRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      const { reduceMotion } = conditions as { reduceMotion: boolean }
      if (reduceMotion) return
      const intro = gsap.timeline({ defaults: { ease: motionTokens.ease.editorial } })
      intro.from('.shipping-hero-frame span', { autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: motionTokens.ease.soft }, 0)
      intro.from('.shipping-hero .eyebrow, .shipping-hero h1, .shipping-hero p, .shipping-hero-meta > *', {
        y: 18, autoAlpha: 0, duration: 0.7, stagger: motionTokens.stagger.editorial, ease: motionTokens.ease.settle,
      }, 0.08)
      intro.from('.shipping-intro > div, .shipping-timeline, .shipping-terms, .shipping-demo-note, .info-bottom-link', {
        y: 22, autoAlpha: 0, duration: motionTokens.duration.reveal, stagger: 0.07, ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
      }, 0.22)
    }, root)
    return () => mm.revert()
  }, { scope: pageRef, dependencies: [language], revertOnUpdate: true })

  return (
    <div className="info-page shipping-page page-gutter" ref={pageRef}>
      <Breadcrumb items={[{ label: t(language, 'shippingInfo') }]} />

      <section className="shipping-hero" aria-labelledby="shipping-hero-title">
        <div className="shipping-hero-frame" aria-hidden="true"><span /><span /><span /><span /></div>
        <span className="eyebrow">DELIVERY / RETURNS</span>
        <h1 id="shipping-hero-title">{fa ? 'از انتخاب تا رسیدن.' : 'From selection to your door.'}</h1>
        <p>{fa ? 'مسیر سفارش و شرایط نمونه ارسال و بازگشت، بدون متن‌های ریز و غافلگیری.' : 'A clear look at the sample delivery and return flow, without surprises in the fine print.'}</p>
        <div className="shipping-hero-meta">
          <span>{fa ? 'تهران ۱–۲ روز کاری' : 'Tehran 1–2 business days'}</span>
          <span>{fa ? 'ارسال رایگان بالای ۳۰ میلیون' : 'Free over 30M toman'}</span>
          <span>{fa ? 'بازگشت تا ۷ روز' : 'Seven-day returns'}</span>
        </div>
      </section>

      <div className="shipping-intro">
        {highlights.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.index}>
              <i><Icon size={18} /></i>
              <span>
                <small>{item.index}</small>
                <b>{item.title}</b>
                <em>{item.copy}</em>
              </span>
            </div>
          )
        })}
      </div>

      <section className="shipping-timeline">
        <span className="eyebrow">THE JOURNEY / 01 — 04</span>
        <h2>{fa ? 'چهار قدم تا رسیدن سفارش.' : 'Four steps to a finished order.'}</h2>
        {steps.map(([n, title, copy]) => (
          <div key={n}>
            <span>{n}</span>
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
            <span className="shipping-line" />
          </div>
        ))}
      </section>

      <section className="shipping-terms">
        <div>
          <span className="eyebrow">RETURN CONDITIONS</span>
          <h2>{fa ? 'بازگشت، با آسودگی.' : 'Returns, with clarity.'}</h2>
          <p>{fa ? 'شرایط نمونه بازگشت کوتاه و مشخص است تا قبل از انتخاب، تصویر روشنی داشته باشید.' : 'The sample return terms stay short and specific, so the choice feels clear before you buy.'}</p>
        </div>
        <ul>
          {terms.map((line, index) => (
            <li key={line}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <Check size={16} />
              {line}
            </li>
          ))}
        </ul>
      </section>

      <div className="shipping-demo-note">
        <MessageCircle size={18} />
        <p>{fa ? 'یادآوری: شرایط بالا برای توضیح تجربه طراحی‌شده‌اند. این نسخه نمایشی، ارسال، رهگیری یا بازپرداخت واقعی انجام نمی‌دهد.' : 'Note: These terms describe the intended experience. This demo does not arrange real delivery, tracking or refunds.'}</p>
      </div>

      <div className="info-bottom-link">
        <span>{fa ? 'پرسش دیگری دارید؟' : 'Have another question?'}</span>
        <TextLink to="/faq">{t(language, 'faq')}</TextLink>
      </div>
    </div>
  )
}

function DocumentPage({type}:{type:'terms'|'privacy'}) {
  const language = useStore((s) => s.language)
  const isTerms=type==='terms'
  const heading=isTerms?t(language,'terms'):t(language,'privacy')
  const faTerms=[['۱. ماهیت فروشگاه','نُکسرا در این پروژه یک رابط کاربری نمایشی است. محصولات، قیمت‌ها، موجودی، تخفیف‌ها، سفارش‌ها و اطلاعات تماس نمونه‌اند و خرید واقعی شکل نمی‌گیرد.'],['۲. سفارش و پرداخت','هیچ درگاه پرداخت یا پردازش مالی متصل نیست. فرم تسویه‌حساب صرفاً مسیر ثبت سفارش آزمایشی را نمایش می‌دهد و اطلاعات کارت یا رمز بانکی دریافت نمی‌کند.'],['۳. حساب کاربری','ورود و ثبت‌نام برای نمایش تجربه کاربری طراحی شده‌اند. گذرواژه شما اعتبارسنجی نمایشی می‌شود و ذخیره یا ارسال نمی‌شود.'],['۴. موجودی و قیمت','اطلاعات کالا برای نمایش محصول است و تعهدی درباره قیمت یا امکان تأمین ایجاد نمی‌کند. قیمت فروشگاه فارسی بر مبنای تومان نمونه‌سازی شده است.'],['۵. مسئولیت محتوا','مشخصات فنی ممکن است برای مدل‌های واقعی تفاوت داشته باشند. پیش از هر خرید واقعی، مشخصات، ضمانت و عرضه را از فروشنده بررسی کنید.'],['۶. تغییر شرایط','این متن نمونه، راهنمای قرارداد واقعی نیست. در یک فروشگاه عملیاتی، نسخه معتبر باید پیش از عرضه با سیاست‌های فروشنده تطبیق داده شود.']]
  const faPrivacy=[['۱. داده‌های نمایشی','سبد خرید، علاقه‌مندی‌ها، مقایسه، زبان و تاریخچه نمونه در فضای ذخیره‌سازی محلی مرورگر نگهداری می‌شوند تا تجربه پس از بازگشت حفظ شود.'],['۲. داده‌های فرم','اطلاعات فرم تماس، پروفایل و تسویه‌حساب به سرور فرستاده نمی‌شوند. گذرواژه یا اطلاعات پرداخت در حافظه پایدار ذخیره نمی‌شود.'],['۳. پاک‌سازی اطلاعات','برای پاک‌کردن داده‌های محلی می‌توانید اطلاعات سایت را از تنظیمات مرورگر حذف کنید. حذف داده‌ها از یک دستگاه، دستگاه دیگر را تغییر نمی‌دهد.'],['۴. ابزارهای شخص ثالث','این نمونه برای فونت‌ها از بسته‌های فونت محلی پروژه استفاده می‌کند. هیچ ابزار تحلیل‌گر یا رهگیر تبلیغاتی در رابط افزوده نشده است.'],['۵. داده‌های واقعی','اگر این رابط به سرویس واقعی وصل شود، شیوه جمع‌آوری، پردازش، امنیت و مدت نگهداری داده‌ها باید در سیاست عملیاتی جداگانه توضیح داده شود.'],['۶. نسخه و تماس','این سند برای یک رابط نمایشی نوشته شده است. برای پرسش درباره تجربه پروژه می‌توانید به صفحه تماس بروید.']]
  const enTerms=[['1. Nature of this storefront','Noxera in this project is a frontend demonstration. Products, prices, stock, discounts, orders and contact details are examples; no real purchase is made.'],['2. Orders and payment','No payment gateway or financial processor is connected. Checkout demonstrates an order flow and never asks for card numbers or banking credentials.'],['3. Customer accounts','Sign-in and registration illustrate the intended experience. Passwords are checked only in the browser and are not saved or transmitted.'],['4. Availability and prices','Product information is illustrative and does not guarantee stock or pricing. The Persian storefront sample prices are in toman.'],['5. Product information','Specifications may differ from real products. Before an actual purchase, confirm the details, warranty and availability with a seller.'],['6. Changes to these terms','This sample text is not a contract for a real shop. An operational storefront should publish terms approved for its own service.']]
  const enPrivacy=[['1. Demo preferences','Your bag, saved list, comparison, language and sample order history use local browser storage so the demo can remember them.'],['2. Form information','Contact, profile and checkout form values are not sent to a server. Passwords and payment information are not stored persistently.'],['3. Clearing data','Remove this site’s data in your browser settings to clear local demo state. Clearing one device does not affect another.'],['4. Third-party tools','Fonts are bundled with the project. No analytics or advertising tracker has been added to this frontend.'],['5. Real customer data','If this interface connects to a live service, collection, processing, security and retention practices need a separate operational policy.'],['6. Version and questions','This document describes a demonstration interface. Contact the team through the contact page with questions about the project.']]
  const sections=language==='fa'?(isTerms?faTerms:faPrivacy):(isTerms?enTerms:enPrivacy)
  return <div className="info-page page-gutter"><Breadcrumb items={[{label:heading}]} /><PageHeading eyebrow={`NOXERA / ${isTerms?'TERMS':'PRIVACY'}`} title={heading} description={language==='fa'?'نسخه نمایشی · آخرین بازبینی: ۲۸ دسامبر ۲۰۲۶':'Demo storefront · Last reviewed: 28 December 2026'} /><div className="document-layout"><aside><span className="eyebrow">IN THIS DOCUMENT</span>{sections.map(([title],index)=><a key={title} href={`#doc-${index+1}`}><span>0{index+1}</span>{title?.split(' ').slice(0,4).join(' ')}</a>)}</aside><article>{sections.map(([title,copy],index)=><section id={`doc-${index+1}`} key={title}><span className="eyebrow">SECTION / 0{index+1}</span><h2>{title}</h2><p>{copy}</p></section>)}<div className="document-contact">{language==='fa'?'برای پرسش درباره این سند،':'Questions about this document?'} <Link to="/contact">{t(language,'contact')}</Link></div></article></div></div>
}

function NotFoundPage({language}:{language:'fa'|'en'}) {
  return <div className="not-found page-gutter"><Breadcrumb items={[{label:'404'}]} /><div className="not-found-content"><span className="not-found-number">404</span><span className="eyebrow">A SMALL DETOUR</span><h1>{language==='fa'?'این مسیر به جایی نمی‌رسد.':'This path goes nowhere.'}</h1><p>{language==='fa'?'صفحه‌ای که دنبالش بودید پیدا نشد؛ اما چیزهای خوب دیگری برای کشف هست.':'We could not find that page, but there are other good things to discover.'}</p><div><Link to="/" className="button button-primary">{t(language,'home')}<DirectionArrow lang={language} diagonal /></Link><Link to="/products" className="button button-outline">{t(language,'products')}</Link></div></div><span className="not-found-brand">N.</span></div>
}
