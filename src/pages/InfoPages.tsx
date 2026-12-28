import { useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowUpRight, Check, ChevronDown, Mail, MapPin, MessageCircle, PackageCheck, Phone, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../data/catalog'
import { asset } from '../assets'
import { t } from '../i18n'
import { useStore } from '../store'
import { Breadcrumb, Button, DirectionArrow, PageHeading, SectionHeading, TextLink } from '../components/ui'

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

function AboutPage() {
  const language = useStore((s) => s.language)
  const values = language === 'fa' ? [
    ['کمتر، بهتر', 'به‌جای شلوغ‌کردن انتخاب‌ها، محصولاتی را کنار هم می‌گذاریم که دلیل خوبی برای حضورشان دارند.'],
    ['شفاف و روشن', 'مشخصات، قیمت و محدودیت‌ها باید همان‌جایی باشند که به آن‌ها نیاز دارید.'],
    ['انسان در مرکز', 'فناوری وقتی ارزش دارد که به روز واقعی شما خدمت کند؛ نه این‌که از شما بیشتر بخواهد.'],
  ] : [
    ['Fewer, better', 'We bring together pieces with a good reason to be here, instead of making the choice feel endless.'],
    ['Clear by design', 'Specifications, prices and limitations should be where you need them, in plain language.'],
    ['People first', 'Technology matters when it serves your actual day, instead of asking more of you.'],
  ]
  return <div className="about-page"><div className="page-gutter"><Breadcrumb items={[{ label: t(language, 'about') }]} /></div><section className="about-hero page-gutter"><img src={asset('assets/hero-noxera.webp')} alt="" /><div className="about-hero-shade" /><div><span className="eyebrow">NOXERA / A POINT OF VIEW</span><h1>{language==='fa'?<>خوب انتخاب کن.<br /><em>با خیال راحت.</em></>:<>Choose with care.<br /><em>Live with ease.</em></>}</h1><p>{language==='fa'?'نُکسرا برای وقت‌هایی ساخته شده که می‌خواهید انتخابی آگاهانه داشته باشید؛ ساده، دقیق و متناسب با زندگی واقعی.':'Noxera is for the moments when you want to choose with care: clearly, thoughtfully, and for the life you actually live.'}</p></div><span className="about-coordinate">35°41′N / TEHRAN</span></section>
    <section className="about-statement page-gutter"><span className="eyebrow">OUR IDEA / 01</span><h2>{language==='fa'?<>محصول خوب،<br /><em>فضا باز می‌کند.</em></>:<>The right object<br /><em>makes more room.</em></>}</h2><div><p>{language==='fa'?'در جهانی با گزینه‌های بی‌پایان، ما به انتخاب‌هایی باور داریم که بعد از خرید هم درست به‌نظر می‌رسند. هر محصول باید تجربه‌ای ساده‌تر، کاری روان‌تر یا لحظه‌ای لذت‌بخش‌تر به روز شما اضافه کند.':'In a world of endless options, we believe in choices that still feel right after you take them home. Each product should make a task easier, a moment calmer or a part of your day more enjoyable.'}</p><p>{language==='fa'?'این فروشگاه تجربه‌ای نمایشی از همان نگاه است؛ مجموعه‌ای نمونه برای نشان‌دادن این‌که خرید فناوری می‌تواند روشن، محترمانه و بی‌دردسر باشد.':'This storefront is a demonstration of that point of view: a sample collection showing how buying technology can feel clear, considered and unhurried.'}</p><TextLink to="/products">{t(language,'shop')}</TextLink></div></section>
    <section className="about-values page-gutter"><SectionHeading eyebrow="THE NOXERA PRINCIPLES" title={language==='fa'?'سه اصل، یک تجربه بهتر.':'Three principles. A better experience.'} />{values.map(([title,copy],index)=><div className="about-value" key={title}><span>0{index+1}</span><h3>{title}</h3><p>{copy}</p><span className="about-value-mark">{index===0?'—':'+'}</span></div>)}</section>
    <section className="about-categories page-gutter"><div><span className="eyebrow">A THOUGHTFUL COLLECTION</span><h2>{language==='fa'?'هر روز، چیزی برای کشف.':'Something to discover, every day.'}</h2><p>{language==='fa'?'از ابزارهای کوچک روزانه تا فناوری‌هایی که مسیرهای تازه باز می‌کنند.':'From the useful things you reach for each day to technology that opens a new path.'}</p></div><div>{categories.slice(0,6).map((cat,index)=><Link key={cat.id} to={`/category/${cat.id}`}><span>0{index+1}</span><b>{language==='fa'?cat.fa:cat.en}</b><DirectionArrow lang={language} diagonal /></Link>)}</div></section>
    <section className="about-closing page-gutter"><div><span className="eyebrow">A GOOD PLACE TO BEGIN</span><h2>{language==='fa'?'پیدا کنیم چه چیزی به کار شما می‌آید.':'Let’s find what works for you.'}</h2></div><Link className="button button-primary" to="/contact">{t(language,'contact')}<DirectionArrow lang={language} diagonal /></Link></section></div>
}

function ContactPage() {
  const language = useStore((s) => s.language)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState<Record<string,string>>({})
  const [sent, setSent] = useState(false)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: Record<string,string> = {}
    if (form.name.trim().length < 3) next.name = language==='fa'?'نام را کامل وارد کنید.':'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = language==='fa'?'ایمیل معتبر وارد کنید.':'Enter a valid email.'
    if (form.message.trim().length < 12) next.message = language==='fa'?'پیام کمی کوتاه است.':'Add a little more detail.'
    setErrors(next)
    if (!Object.keys(next).length) setSent(true)
  }
  return <div className="info-page page-gutter"><Breadcrumb items={[{label:t(language,'contact')}]} /><PageHeading eyebrow="WE’RE HERE TO HELP" title={language==='fa'?'گفت‌وگو را شروع کنیم.':'Let’s start a conversation.'} description={language==='fa'?'برای انتخاب محصول، پیگیری سفارش نمایشی یا هر پرسش دیگری پیام بگذارید.':'Ask us about a product, a demo order or anything else on your mind.'} /><div className="contact-layout"><div className="contact-options"><span className="eyebrow">A HUMAN ANSWER</span><h2>{language==='fa'?'یک راه ساده برای رسیدن به ما.':'A few ways to reach us.'}</h2><a href="mailto:hello@noxera.example"><Mail /><span><b>hello@noxera.example</b><small>{language==='fa'?'پاسخ‌گویی در روزهای کاری':'Replies on business days'}</small></span><ArrowUpRight size={14} /></a><a href="tel:+982191003344"><Phone /><span><b dir="ltr">+98 21 9100 3344</b><small>{language==='fa'?'شنبه تا چهارشنبه · ۹ تا ۱۷':'Sat–Wed · 09:00–17:00'}</small></span><ArrowUpRight size={14} /></a><div><MapPin /><span><b>{language==='fa'?'تهران، ایران':'Tehran, Iran'}</b><small>{language==='fa'?'پاسخ‌گویی آنلاین در سراسر ایران':'Online support across Iran'}</small></span></div><div className="contact-demo-card"><CircleHelpIcon /><p>{language==='fa'?'این فرم نمایشی است و پیام‌ها به صندوق واقعی ارسال نمی‌شوند.':'This is a demo form. Messages are not delivered to a real inbox.'}</p></div></div>
      <div className="contact-form-card">{sent ? <div className="contact-confirm"><span><Check size={26}/></span><span className="eyebrow">MESSAGE / RECEIVED</span><h2>{language==='fa'?'پیامتان آماده است.':'Message received.'}</h2><p>{language==='fa'?'در این نسخه نمایشی چیزی ارسال نشد؛ این پیام برای نشان‌دادن جریان فرم است.':'Nothing was sent in this demo; this confirmation shows the intended contact flow.'}</p><Button variant="outline" onClick={()=>{setSent(false);setForm({name:'',email:'',subject:'',message:''})}}>{language==='fa'?'پیام دیگری بنویسید':'Write another message'}</Button></div> : <form onSubmit={submit} noValidate><span className="eyebrow">SEND A NOTE / 01</span><h2>{language==='fa'?'چه کمکی از دست ما برمی‌آید؟':'How can we help?'}</h2><label className="form-field"><span>{t(language,'formName')}</span><input autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>{errors.name&&<small className="field-error">{errors.name}</small>}</label><label className="form-field"><span>{t(language,'formEmail')}</span><input type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>{errors.email&&<small className="field-error">{errors.email}</small>}</label><label className="form-field"><span>{language==='fa'?'موضوع':'Subject'}</span><select value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}><option value="">{language==='fa'?'انتخاب کنید':'Choose a topic'}</option><option>{language==='fa'?'مشاوره خرید':'Product advice'}</option><option>{language==='fa'?'سفارش نمایشی':'Demo order'}</option><option>{language==='fa'?'همکاری':'Partnership'}</option><option>{language==='fa'?'سایر':'Something else'}</option></select></label><label className="form-field"><span>{language==='fa'?'پیام شما':'Your message'}</span><textarea rows={4} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/>{errors.message&&<small className="field-error">{errors.message}</small>}</label><Button type="submit">{language==='fa'?'ثبت پیام نمایشی':'Submit demo message'}<DirectionArrow lang={language} diagonal /></Button></form>}</div></div></div>
}

function CircleHelpIcon(){ return <MessageCircle size={20}/> }

function FaqPage() {
  const language = useStore((s) => s.language)
  const [open, setOpen] = useState(0)
  const fa = [
    ['سفارش‌ها چطور ثبت می‌شوند؟','در این نسخه، ثبت سفارش کاملاً نمایشی است و هیچ پرداخت واقعی یا ارسال خودکاری انجام نمی‌شود.'],
    ['قیمت‌ها به چه واحدی هستند؟','قیمت‌های فروشگاه فارسی بر اساس تومان نمایش داده می‌شوند. قیمت و تخفیف‌ها نمونه هستند.'],
    ['ارسال به شهرهای دیگر دارید؟','در تجربه واقعی، مقصدهای ارسال می‌توانند سراسر ایران را پوشش دهند. در این دموی فرانت‌اند، نشانی ذخیره یا ارسال نمی‌شود.'],
    ['چطور محصول را مقایسه کنم؟','نماد مقایسه کنار کارت محصول را انتخاب کنید. می‌توانید تا چهار محصول را در صفحه مقایسه کنار هم ببینید.'],
    ['می‌توانم محصول را بازگردانم؟','سیاست نمونه بازگشت تا هفت روز پس از تحویل و با بسته‌بندی سالم را در نظر می‌گیرد؛ اجرای آن در نسخه نمایشی وجود ندارد.'],
    ['اطلاعات حساب یا پرداخت ذخیره می‌شوند؟','گذرواژه یا اطلاعات کارت بانکی هرگز در این نمونه ذخیره نمی‌شود. فرم‌های حساب و پرداخت فقط نمایشی‌اند.'],
    ['کد تخفیف چگونه کار می‌کند؟','کد NOXERA10 در سبد خرید ده درصد تخفیف آزمایشی روی مبلغ کالاها اعمال می‌کند.'],
    ['چطور با پشتیبانی تماس بگیرم؟','از فرم تماس همین سایت استفاده کنید. در این نسخه، پیام فرم به سرویس واقعی فرستاده نمی‌شود.'],
  ]
  const en = [
    ['How are orders placed?','Orders are simulated in this version. No real payment is taken and nothing is automatically shipped.'],
    ['What currency is used?','The Persian storefront uses toman. Prices and discounts are sample data.'],
    ['Do you deliver to other cities?','A real service could cover destinations across Iran. In this frontend demo, addresses are not saved or transmitted.'],
    ['How do I compare products?','Use the compare icon on a product card. You can view up to four pieces side by side.'],
    ['Can I return a product?','The sample policy allows seven days after delivery with the original packaging; this frontend does not process returns.'],
    ['Are account or payment details saved?','Passwords and card details are never stored in this demo. Account and checkout forms are simulated.'],
    ['How does the discount code work?','NOXERA10 applies a simulated 10% discount to products in your bag.'],
    ['How can I reach support?','Use the contact form on this site. In this version, messages are not sent to a live service.'],
  ]
  const rows = language==='fa'?fa:en
  return <div className="info-page page-gutter"><Breadcrumb items={[{label:t(language,'faq')}]} /><PageHeading eyebrow="GOOD QUESTIONS" title={language==='fa'?'پاسخ‌ها، کوتاه و روشن.':'Answers, clearly given.'} description={language==='fa'?'چند پاسخ درباره انتخاب محصول، سفارش و تجربه نمایشی نُکسرا.':'A few answers about products, orders and the Noxera demo experience.'} /><div className="faq-layout"><aside className="faq-aside"><span className="eyebrow">FAQ / 01 — 08</span><h2>{language==='fa'?'سؤال دیگری دارید؟':'Still have a question?'}</h2><p>{language==='fa'?'برای پاسخ شخصی‌تر، با ما در تماس باشید.':'For a more personal answer, get in touch.'}</p><Link className="button button-outline" to="/contact">{t(language,'contact')}<DirectionArrow lang={language} diagonal /></Link></aside><div className="faq-list">{rows.map(([question,answer],index)=><div className={`faq-item ${open===index?'faq-open':''}`} key={question}><button onClick={()=>setOpen(open===index?-1:index)} aria-expanded={open===index}><span>{String(index+1).padStart(2,'0')}</span><b>{question}</b><ChevronDown size={18}/></button><AnimatePresence initial={false}>{open===index&&<motion.div className="faq-answer" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}><p>{answer}</p></motion.div>}</AnimatePresence></div>)}</div></div></div>
}

function ShippingPage() {
  const language = useStore((s) => s.language)
  const steps = language==='fa'?[
    ['۱','ثبت درخواست','بعد از ثبت، خلاصه سفارش نمایشی در صفحه حساب قابل مشاهده است.'],
    ['۲','آماده‌سازی','زمان آماده‌سازی محصولات در تجربه واقعی، با توجه به موجودی اعلام می‌شود.'],
    ['۳','ارسال','ارسال نمونه در تهران ۱ تا ۲ و سایر شهرها ۲ تا ۴ روز کاری در نظر گرفته شده است.'],
    ['۴','تحویل و بررسی','مهلت هفت‌روزه بازگشت از زمان تحویل کالا و با بسته‌بندی سالم آغاز می‌شود.'],
  ] : [['01','Place a request','The demo order summary appears in your account after submission.'],['02','Preparation','Real preparation times would depend on verified stock.'],['03','Delivery','The sample estimate is 1–2 business days in Tehran and 2–4 elsewhere.'],['04','Review and return','The sample seven-day return window begins on delivery, with original packaging.']]
  return <div className="info-page page-gutter"><Breadcrumb items={[{label:t(language,'shippingInfo')}]} /><PageHeading eyebrow="DELIVERY / RETURNS" title={language==='fa'?'از انتخاب تا رسیدن.' :'From selection to your door.'} description={language==='fa'?'مسیر سفارش و شرایط نمونه ارسال و بازگشت، بدون متن‌های ریز و غافلگیری.':'A clear look at the sample delivery and return flow, without surprises in the fine print.'} /><div className="shipping-intro"><div><Truck/><span><b>{language==='fa'?'ارسال استاندارد':'Standard delivery'}</b><small>{language==='fa'?'تهران: ۱–۲ روز کاری · سایر شهرها: ۲–۴ روز کاری':'Tehran: 1–2 business days · Other cities: 2–4 business days'}</small></span></div><div><PackageCheck/><span><b>{language==='fa'?'ارسال رایگان':'Complimentary delivery'}</b><small>{language==='fa'?'برای سفارش‌های بالای ۳۰ میلیون تومان':'On sample orders over 30M toman'}</small></span></div><div><ShieldCheck/><span><b>{language==='fa'?'بازگشت تا ۷ روز':'Seven-day returns'}</b><small>{language==='fa'?'با شرایط و بسته‌بندی سالم':'When conditions and packaging are met'}</small></span></div></div><section className="shipping-timeline"><span className="eyebrow">THE JOURNEY / 01 — 04</span>{steps.map(([n,title,copy])=><div key={n}><span>{n}</span><div><h2>{title}</h2><p>{copy}</p></div><span className="shipping-line" /></div>)}</section><div className="shipping-terms"><div><span className="eyebrow">RETURN CONDITIONS</span><h2>{language==='fa'?'بازگشت، با آسودگی.':'Returns, with clarity.'}</h2></div><ul>{(language==='fa'?['درخواست بازگشت باید تا هفت روز پس از تحویل ثبت شود.','کالا، جعبه و لوازم همراه سالم و کامل باشند.','کالاهای مصرفی، فعال‌شده یا آسیب‌دیده مشمول بازگشت نیستند.','بررسی و بازپرداخت در تجربه واقعی پس از تأیید وضعیت کالا انجام می‌شود.']:['Submit a return request within seven days of delivery.','Keep the product, box and included items complete and in good condition.','Activated, consumable or damaged items are not eligible.','In a real service, inspection and refund follow approval of the returned item.']).map((line)=><li key={line}><Check size={14}/>{line}</li>)}</ul></div><div className="shipping-demo-note">{language==='fa'?'یادآوری: شرایط بالا برای توضیح تجربه طراحی‌شده‌اند. این نسخه نمایشی، ارسال، رهگیری یا بازپرداخت واقعی انجام نمی‌دهد.':'Note: These terms describe the intended experience. This demo does not arrange real delivery, tracking or refunds.'}</div><div className="info-bottom-link"><span>{language==='fa'?'پرسش دیگری دارید؟':'Have another question?'}</span><TextLink to="/faq">{t(language,'faq')}</TextLink></div></div>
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
