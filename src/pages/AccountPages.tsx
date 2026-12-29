import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowUpRight, Check, CircleUserRound, Heart, LockKeyhole, LogOut, PackageCheck, Settings2, UserRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { products } from '../data/catalog'
import { brandName, formatPrice, productName, t } from '../i18n'
import { motionTokens } from '../motion'
import { useStore } from '../store'
import { Breadcrumb, Button, EmptyState, PageHeading, ProductGrid, TextLink } from '../components/ui'

gsap.registerPlugin(useGSAP)

type AccountMode = 'login' | 'register' | 'dashboard' | 'profile' | 'orders' | 'order'

export default function AccountPages({ mode }: { mode: AccountMode }) {
  if (mode === 'login' || mode === 'register') return <AuthPage mode={mode} />
  if (mode === 'dashboard') return <DashboardPage />
  if (mode === 'profile') return <ProfilePage />
  if (mode === 'orders') return <OrdersPage />
  return <OrderDetailPage />
}

function AuthPage({ mode }: { mode: 'login'|'register' }) {
  const language = useStore((s) => s.language)
  const navigate = useNavigate()
  const registering = mode === 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showDemo, setShowDemo] = useState(false)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (registering && name.trim().length < 3) { setError(language === 'fa' ? 'نام را کامل وارد کنید.' : 'Enter your name.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError(language === 'fa' ? 'ایمیل معتبر وارد کنید.' : 'Enter a valid email address.'); return }
    if (password.length < 8) { setError(language === 'fa' ? 'گذرواژه آزمایشی باید دست‌کم ۸ نویسه داشته باشد.' : 'Use at least 8 characters for this demo.'); return }
    setError('')
    setShowDemo(true)
    window.setTimeout(() => navigate('/account'), 550)
  }
  return <div className="auth-page page-gutter"><Breadcrumb items={[{ label: t(language, 'account') }, { label: registering ? t(language, 'register') : t(language, 'login') }]} /><section className="auth-layout"><div className="auth-editorial"><span className="eyebrow">NOXERA / YOUR SPACE</span><h1>{language === 'fa' ? <>فناوری،<br /><em>به شیوه شما.</em></> : <>Technology,<br /><em>on your terms.</em></>}</h1><p>{language === 'fa' ? 'سفارش‌ها و انتخاب‌های محبوبتان، یک‌جا و در دسترس.' : 'Your orders and saved pieces, together in one place.'}</p><div className="auth-ornament"><CircleUserRound size={19} /><span>PERSONAL / 01</span></div></div><div className="auth-card"><span className="eyebrow">{registering ? 'A NEW ACCOUNT' : 'WELCOME BACK'}</span><h2>{registering ? t(language, 'register') : t(language, 'login')}</h2><p>{language === 'fa' ? 'برای ادامه، اطلاعات حساب نمایشی را وارد کنید.' : 'Enter your demo account details to continue.'}</p><form onSubmit={submit} noValidate>{registering && <label className="form-field"><span>{t(language, 'formName')}</span><input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>}<label className="form-field"><span>{t(language, 'formEmail')}</span><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label><label className="form-field"><span>{t(language, 'formPassword')}</span><input type="password" autoComplete={registering ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} /></label>{error && <span className="field-error">{error}</span>}{showDemo && <span className="auth-success"><Check size={14} />{language === 'fa' ? 'ادامه در حالت نمایشی…' : 'Continuing in demo mode…'}</span>}<Button type="submit" className="full-button">{registering ? t(language, 'register') : t(language, 'login')}<ArrowUpRight size={15} /></Button></form><div className="auth-switch">{registering ? (language === 'fa' ? 'قبلاً حساب دارید؟' : 'Already have an account?') : (language === 'fa' ? 'برای اولین بار اینجایید؟' : 'New to Noxera?')} <Link to={registering ? '/account/login' : '/account/register'}>{registering ? t(language, 'login') : t(language, 'register')}</Link></div><div className="auth-demo-note"><LockKeyhole size={15} /><span>{language === 'fa' ? 'گذرواژه در این نسخه ذخیره نمی‌شود؛ ورود واقعی انجام نمی‌گیرد.' : 'Passwords are not stored. This demo does not authenticate a real account.'}</span></div></div></section></div>
}

function DashboardPage() {
  const language = useStore((s) => s.language)
  const orders = useStore((s) => s.orders)
  const wishlist = useStore((s) => s.wishlist)
  const recent = useStore((s) => s.recent)
  const pageRef = useRef<HTMLDivElement>(null)
  const fa = language === 'fa'
  const recentProducts = products.filter((p) => recent.includes(p.id)).slice(0, 4)
  const recentOrder = orders[0]
  const stats = [
    { index: '01', eyebrow: 'ORDERS', value: orders.length.toLocaleString(fa ? 'fa-IR' : 'en-US'), label: t(language, 'orders') },
    { index: '02', eyebrow: 'SAVED', value: wishlist.length.toLocaleString(fa ? 'fa-IR' : 'en-US'), label: t(language, 'wishlist') },
    { index: '03', eyebrow: 'MEMBER SINCE', value: '2026', label: fa ? 'نسخه نمایشی' : 'Demo storefront' },
  ]

  useGSAP(() => {
    const root = pageRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      const { reduceMotion } = conditions as { reduceMotion: boolean }
      if (reduceMotion) return
      const intro = gsap.timeline({ defaults: { ease: motionTokens.ease.editorial } })
      intro.from('.account-hero-frame span', { autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: motionTokens.ease.soft }, 0)
      intro.from('.account-hero .eyebrow, .account-hero h1, .account-hero p, .account-hero-meta > *, .demo-account-pill', {
        y: 18, autoAlpha: 0, duration: 0.7, stagger: motionTokens.stagger.editorial, ease: motionTokens.ease.settle,
      }, 0.08)
      intro.from('.account-sidebar, .account-stats > div, .account-recent-order, .account-quick-links, .account-recent-products', {
        y: 22, autoAlpha: 0, duration: motionTokens.duration.reveal, stagger: 0.07, ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
      }, 0.22)
    }, root)
    return () => mm.revert()
  }, { scope: pageRef, dependencies: [language], revertOnUpdate: true })

  return (
    <div className="account-page account-dashboard page-gutter" ref={pageRef}>
      <Breadcrumb items={[{ label: t(language, 'account') }]} />

      <section className="account-hero" aria-labelledby="account-hero-title">
        <div className="account-hero-frame" aria-hidden="true"><span /><span /><span /><span /></div>
        <span className="eyebrow">YOUR NOXERA / 01</span>
        <h1 id="account-hero-title">{fa ? 'خوش آمدید.' : 'Welcome back.'}</h1>
        <p>{fa ? 'حساب نمایشی شما؛ برای مرور سفارش‌ها و انتخاب‌ها.' : 'Your demo account, for orders and pieces you have saved.'}</p>
        <div className="account-hero-meta">
          <span>{fa ? 'سفارش‌ها و علاقه‌مندی‌ها' : 'Orders and saved pieces'}</span>
          <span>{fa ? 'بدون ورود واقعی' : 'No real sign-in'}</span>
          <span>NOXERA / 2026</span>
        </div>
        <span className="demo-account-pill"><span />{fa ? 'حساب نمایشی' : 'Demo account'}</span>
      </section>

      <div className="account-overview">
        <div className="account-sidebar">
          <div className="account-user-mark"><UserRound size={23} /></div>
          <span className="eyebrow">NOXERA MEMBER</span>
          <h2>{fa ? 'کاربر مهمان' : 'Guest member'}</h2>
          <span>{fa ? 'حساب آزمایشی' : 'Demo account'}</span>
          <nav>
            <Link className="active" to="/account"><CircleUserRound size={16} />{fa ? 'نمای کلی' : 'Overview'}</Link>
            <Link to="/account/orders"><PackageCheck size={16} />{t(language, 'orders')}</Link>
            <Link to="/account/profile"><Settings2 size={16} />{t(language, 'profile')}</Link>
            <Link to="/wishlist"><Heart size={16} />{t(language, 'wishlist')}</Link>
          </nav>
          <Link className="account-signout" to="/account/login"><LogOut size={15} />{fa ? 'خروج از نمای نمایشی' : 'Exit demo view'}</Link>
        </div>

        <div className="account-main">
          <div className="account-stats">
            {stats.map((item) => (
              <div key={item.index}>
                <small>{item.index}</small>
                <span className="eyebrow">{item.eyebrow}</span>
                <b>{item.value}</b>
                <em>{item.label}</em>
              </div>
            ))}
          </div>

          {recentOrder && (
            <section className="account-recent-order">
              <div className="account-section-heading">
                <div>
                  <span className="eyebrow">LATEST ACTIVITY</span>
                  <h2>{fa ? 'سفارش اخیر' : 'Recent order'}</h2>
                </div>
                <TextLink to="/account/orders">{t(language, 'orders')}</TextLink>
              </div>
              <Link className="order-summary-row" to={`/account/orders/${recentOrder.id}`}>
                <div className="order-mini-mark"><PackageCheck /></div>
                <div>
                  <b>{recentOrder.id}</b>
                  <span>{new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-GB', { dateStyle: 'medium' }).format(new Date(recentOrder.date))} · {recentOrder.lines.length} {fa ? 'قلم' : 'items'}</span>
                </div>
                <span className={`status-pill status-${recentOrder.status}`}>{statusName(language, recentOrder.status)}</span>
                <b className="order-mini-total">{formatPrice(recentOrder.total, language)}</b>
                <ArrowUpRight size={15} />
              </Link>
            </section>
          )}

          <section className="account-quick-links">
            <div className="account-section-heading">
              <div>
                <span className="eyebrow">KEEP EXPLORING</span>
                <h2>{fa ? 'راه‌های میان‌بر' : 'Quick access'}</h2>
              </div>
            </div>
            <div>
              <Link to="/products"><span>01</span><b>{t(language, 'products')}</b><ArrowUpRight /></Link>
              <Link to="/compare"><span>02</span><b>{t(language, 'compare')}</b><ArrowUpRight /></Link>
              <Link to="/contact"><span>03</span><b>{t(language, 'contact')}</b><ArrowUpRight /></Link>
            </div>
          </section>
        </div>
      </div>

      {recentProducts.length > 0 && (
        <section className="account-recent-products">
          <div className="account-section-heading">
            <div>
              <span className="eyebrow">RECENTLY VIEWED</span>
              <h2>{fa ? 'آخرین بازدیدها' : 'Recently viewed'}</h2>
            </div>
          </div>
          <ProductGrid items={recentProducts} />
        </section>
      )}
    </div>
  )
}

function ProfilePage() {
  const language = useStore((s) => s.language)
  const pageRef = useRef<HTMLDivElement>(null)
  const fa = language === 'fa'
  const [form, setForm] = useState({ name: fa ? 'کاربر مهمان' : 'Guest member', email: '', phone: '' })
  const [saved, setSaved] = useState(false)

  useGSAP(() => {
    const root = pageRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      const { reduceMotion } = conditions as { reduceMotion: boolean }
      if (reduceMotion) return
      const intro = gsap.timeline({ defaults: { ease: motionTokens.ease.editorial } })
      intro.from('.account-hero-frame span', { autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: motionTokens.ease.soft }, 0)
      intro.from('.account-hero .eyebrow, .account-hero h1, .account-hero p, .account-hero-meta > *', {
        y: 18, autoAlpha: 0, duration: 0.7, stagger: motionTokens.stagger.editorial, ease: motionTokens.ease.settle,
      }, 0.08)
      intro.from('.account-nav-card, .profile-form > *', {
        y: 18, autoAlpha: 0, duration: motionTokens.duration.reveal, stagger: 0.05, ease: motionTokens.ease.settle, clearProps: 'transform,visibility',
      }, 0.22)
    }, root)
    return () => mm.revert()
  }, { scope: pageRef, dependencies: [language], revertOnUpdate: true })

  return (
    <div className="account-page profile-page page-gutter" ref={pageRef}>
      <Breadcrumb items={[{ label: t(language, 'account'), to: '/account' }, { label: t(language, 'profile') }]} />

      <section className="account-hero" aria-labelledby="profile-hero-title">
        <div className="account-hero-frame" aria-hidden="true"><span /><span /><span /><span /></div>
        <span className="eyebrow">YOUR DETAILS / 02</span>
        <h1 id="profile-hero-title">{t(language, 'profile')}</h1>
        <p>{fa ? 'اطلاعات این فرم ذخیره نمی‌شوند و فقط برای نمایش تجربه کاربری هستند.' : 'This form is for the demo experience only and does not save your details.'}</p>
        <div className="account-hero-meta">
          <span>{fa ? 'نام، ایمیل و شماره همراه' : 'Name, email and mobile'}</span>
          <span>{fa ? 'بدون ذخیره واقعی' : 'Nothing is stored'}</span>
          <span>NOXERA / 02</span>
        </div>
      </section>

      <div className="profile-layout">
        <AccountNavigation active="profile" />
        <form className="profile-form" onSubmit={(event) => { event.preventDefault(); setSaved(true) }}>
          <div className="profile-form-heading">
            <span className="eyebrow">PERSONAL INFORMATION</span>
            <h2>{fa ? 'اطلاعات شخصی' : 'Personal details'}</h2>
            <p>{fa ? 'برای دیدن جریان فرم، فیلدها را پر کنید و ذخیره نمایشی را بزنید.' : 'Fill the fields and save to preview the intended profile flow.'}</p>
          </div>
          <label className="form-field"><span>{t(language, 'formName')}</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
          <label className="form-field"><span>{t(language, 'formEmail')}</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" placeholder="name@example.com" /></label>
          <label className="form-field"><span>{t(language, 'formPhone')}</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="0912 345 6789" /></label>
          <Button type="submit">{saved ? (fa ? 'ثبت نمایشی شد' : 'Saved in demo') : (fa ? 'ذخیره نمایشی' : 'Save demo details')}<Check size={15} /></Button>
          <small className="profile-note">{t(language, 'demo')}</small>
        </form>
      </div>
    </div>
  )
}

function OrdersPage() {
  const language = useStore((s) => s.language)
  const orders = useStore((s) => s.orders)
  return <div className="account-page page-gutter"><Breadcrumb items={[{ label: t(language, 'account'), to: '/account' }, { label: t(language, 'orders') }]} /><PageHeading eyebrow="YOUR HISTORY / 03" title={t(language, 'orders')} description={language === 'fa' ? 'سفارش‌های آزمایشی و تاریخچه نمایشی حساب شما.' : 'Demo orders and the activity in this storefront.'} /><div className="profile-layout"><AccountNavigation active="orders" /><div className="order-list-panel">{orders.length ? orders.map((order) => <OrderRow key={order.id} order={order} />) : <EmptyState title={language === 'fa' ? 'هنوز سفارشی ثبت نشده.' : 'No orders yet.'} />}</div></div></div>
}

function OrderDetailPage() {
  const { id } = useParams()
  const language = useStore((s) => s.language)
  const order = useStore((s) => s.orders.find((item) => item.id === id))
  if (!order) return <div className="page-gutter"><Breadcrumb items={[{ label: t(language, 'orders'), to: '/account/orders' }]} /><EmptyState title={language === 'fa' ? 'سفارش پیدا نشد.' : 'Order not found.'} to="/account/orders" action={t(language, 'orders')} /></div>
  const itemRows = order.lines.map((line) => ({ line, product: products.find((p) => p.id === line.productId) })).filter((row): row is {line: typeof order.lines[number]; product: (typeof products)[number]} => !!row.product)
  return <div className="account-page page-gutter"><Breadcrumb items={[{ label: t(language, 'account'), to: '/account' }, { label: t(language, 'orders'), to: '/account/orders' }, { label: order.id }]} /><PageHeading eyebrow="ORDER / DETAILS" title={order.id} description={new Intl.DateTimeFormat(language === 'fa'?'fa-IR':'en-GB',{dateStyle:'long'}).format(new Date(order.date))} action={<span className={`status-pill status-${order.status}`}>{statusName(language, order.status)}</span>} /><div className="order-detail-layout"><section className="order-detail-card"><div className="order-detail-title"><span className="eyebrow">ITEMS / {String(itemRows.length).padStart(2,'0')}</span><h2>{language === 'fa' ? 'اقلام سفارش' : 'Order items'}</h2></div>{itemRows.map(({ line, product }) => <Link className="order-item-line" to={`/product/${product.id}`} key={product.id}><img src={product.image} alt="" /><span><small>{brandName(language, product)}</small><b>{productName(language, product)}</b><em>{line.quantity} × {formatPrice(product.price, language)}</em></span><strong>{formatPrice(product.price * line.quantity, language)}</strong></Link>)}</section><aside className="order-detail-card"><span className="eyebrow">ORDER SUMMARY</span><div className="summary-row"><span>{t(language, 'status')}</span><b>{statusName(language, order.status)}</b></div><div className="summary-row"><span>{language === 'fa' ? 'روش پرداخت' : 'Payment'}</span><b>{language === 'fa' ? 'نمایشی' : 'Demo only'}</b></div><div className="summary-total"><span>{t(language, 'total')}</span><b>{formatPrice(order.total, language)}</b></div><p className="demo-checkout-note">{t(language, 'demo')}</p></aside></div><div className="account-detail-actions"><Link to="/account/orders"><ArrowLeft size={14} />{language === 'fa' ? 'بازگشت به سفارش‌ها' : 'Back to orders'}</Link></div></div>
}

function AccountNavigation({ active }: { active: 'orders'|'profile' }) {
  const language = useStore((s) => s.language)
  return <nav className="account-nav-card"><Link to="/account"><UserRound size={15} />{language==='fa'?'نمای کلی':'Overview'}</Link><Link className={active==='orders'?'active':''} to="/account/orders"><PackageCheck size={15} />{t(language,'orders')}</Link><Link className={active==='profile'?'active':''} to="/account/profile"><Settings2 size={15} />{t(language,'profile')}</Link><Link to="/wishlist"><Heart size={15} />{t(language,'wishlist')}</Link></nav>
}

function OrderRow({ order }: { order: ReturnType<typeof useStore.getState>['orders'][number] }) {
  const language = useStore((s) => s.language)
  const lead = products.find((p) => p.id === order.lines[0]?.productId)
  return <Link to={`/account/orders/${order.id}`} className="order-list-row"><div className="order-list-art">{lead && <img src={lead.image} alt="" />}</div><div className="order-list-main"><span className="eyebrow">ORDER / {order.id}</span><b>{lead ? productName(language, lead) : (language==='fa'?'سفارش نُکسرا':'Noxera order')}{order.lines.length > 1 ? ` +${order.lines.length-1}` : ''}</b><span>{new Intl.DateTimeFormat(language==='fa'?'fa-IR':'en-GB',{dateStyle:'medium'}).format(new Date(order.date))}</span></div><span className={`status-pill status-${order.status}`}>{statusName(language,order.status)}</span><strong>{formatPrice(order.total,language)}</strong><ArrowUpRight size={16} /></Link>
}

function statusName(language: 'fa'|'en', status: 'processing'|'shipped'|'delivered') {
  if (status === 'delivered') return language==='fa'?'تحویل شده':'Delivered'
  if (status === 'shipped') return language==='fa'?'در مسیر ارسال':'On the way'
  return language==='fa'?'در حال آماده‌سازی':'Processing'
}
