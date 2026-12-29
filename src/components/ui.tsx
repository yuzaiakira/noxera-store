import { motion } from 'motion/react'
import { ArrowDownLeft, ArrowDownRight, Check, Heart, Scale, ShoppingBag, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import type { Product } from '../types'
import { brandName, formatPrice, productName, t } from '../i18n'
import { useStore } from '../store'

export function DirectionArrow({ lang, diagonal = false }: { lang: 'fa' | 'en'; diagonal?: boolean }) {
  if (diagonal) return lang === 'fa' ? <ArrowDownLeft size={15} /> : <ArrowDownRight size={15} />
  return lang === 'fa' ? <ArrowLeftIcon /> : <ArrowRightIcon />
}
function ArrowLeftIcon() { return <ArrowDownLeft className="rtl-arrow" size={16} /> }
function ArrowRightIcon() { return <ArrowDownRight className="ltr-arrow" size={16} /> }

export function TextLink({ to, children, className = '' }: { to: string; children: React.ReactNode; className?: string }) {
  const lang = useStore((s) => s.language)
  return <Link className={`text-link ${className}`} to={to}>{children}<span className="text-link-arrow"><DirectionArrow lang={lang} /></span></Link>
}

export function PageHeading({ eyebrow, title, description: copy, action }: { eyebrow?: string; title: React.ReactNode; description?: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{copy && <p>{copy}</p>}</div>{action && <div className="page-heading-action">{action}</div>}</div>
}

export function SectionHeading({ eyebrow, title, link, to }: { eyebrow?: string; title: string; link?: string; to?: string }) {
  return <div className="section-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>{link && to && <TextLink to={to}>{link}</TextLink>}</div>
}

export function Button({ children, variant = 'primary', className = '', type = 'button', disabled, onClick }: { children: React.ReactNode; variant?: 'primary' | 'outline' | 'quiet'; className?: string; type?: 'button' | 'submit'; disabled?: boolean; onClick?: () => void }) {
  return <button className={`button button-${variant} ${className}`} type={type} disabled={disabled} onClick={onClick} onMouseMove={(event) => {
    if (window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const box = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.translate = `${(event.clientX - box.left - box.width / 2) * .07}px ${(event.clientY - box.top - box.height / 2) * .1}px`
    }
  }} onMouseLeave={(event) => { event.currentTarget.style.translate = '0 0' }}>{children}</button>
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const language = useStore((s) => s.language)
  const saved = useStore((s) => s.wishlist.includes(product.id))
  const compared = useStore((s) => s.compare.includes(product.id))
  const compareCount = useStore((s) => s.compare.length)
  const toggleWishlist = useStore((s) => s.toggleWishlist)
  const toggleCompare = useStore((s) => s.toggleCompare)
  const addToCart = useStore((s) => s.addToCart)
  const [added, setAdded] = useState(false)
  const addedTimer = useRef(0)
  useEffect(() => () => window.clearTimeout(addedTimer.current), [])
  const handleQuickAdd = () => {
    if (!product.available) return
    addToCart(product.id)
    notify(t(language, 'addedToBag'))
    setAdded(true)
    window.clearTimeout(addedTimer.current)
    addedTimer.current = window.setTimeout(() => setAdded(false), 1800)
  }
  const handleCompare = () => {
    if (!compared && compareCount >= 4) {
      notify(t(language, 'compareLimit'))
      return
    }
    toggleCompare(product.id)
    notify(compared ? t(language, 'removedFromCompare') : t(language, 'addedToCompare'))
  }
  const addLabel = !product.available ? t(language, 'unavailable') : added ? t(language, 'added') : t(language, 'add')
  const compareLabel = compared ? t(language, 'removeFromCompare') : t(language, 'addToCompare')
  return <motion.article className="product-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -35px 0px' }} transition={{ duration: 0.48, delay: Math.min(index % 4, 3) * 0.055 }}>
    <div className="product-art">
      <Link className="product-art-link" to={`/product/${product.id}`} aria-label={`${t(language, 'view')}: ${productName(language, product)}`}>
        <img src={product.image} alt={productName(language, product)} loading="lazy" width="700" height="700" />
      </Link>
      <div className="product-badges">{product.fresh && <span>{language === 'fa' ? 'تازه' : 'NEW'}</span>}{product.previousPrice && <span className="badge-sale">{language === 'fa' ? 'پیشنهاد' : 'OFFER'}</span>}</div>
      <div className="product-tools">
        <button className={`icon-button ${saved ? 'is-active' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label={saved ? (language === 'fa' ? 'حذف از علاقه‌مندی‌ها' : 'Remove from saved') : (language === 'fa' ? 'افزودن به علاقه‌مندی‌ها' : 'Save product')}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
        <button className={`icon-button compare-toggle${compared ? ' is-active is-compared' : ''}`} onClick={handleCompare} aria-pressed={compared} aria-label={`${compareLabel} ${productName(language, product)}`} aria-live="polite">{compared ? <Check size={17} /> : <Scale size={17} />}</button>
      </div>
      <button disabled={!product.available} className={`quick-add${added ? ' is-added' : ''}`} onClick={handleQuickAdd} aria-label={`${addLabel} ${productName(language, product)}`} aria-live="polite">{added ? <Check size={16} /> : <ShoppingBag size={16} />}<span>{addLabel}</span></button>
    </div>
    <div className="product-meta"><div className="product-brand">{brandName(language, product)}</div><Link className="product-name" to={`/product/${product.id}`}>{productName(language, product)}</Link>
      <div className="product-card-bottom"><span className={`product-price ${!product.available ? 'muted' : ''}`}>{formatPrice(product.price, language)}</span><span className="product-rating"><Star size={13} fill="currentColor" /> {product.rating}</span></div>
    </div>
  </motion.article>
}

export function ProductGrid({ items }: { items: Product[] }) {
  return <div className="product-grid">{items.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
}

export function EmptyState({ title, detail, to = '/products', action }: { title: string; detail?: string; to?: string; action?: string }) {
  const language = useStore((s) => s.language)
  return <div className="empty-state"><div className="empty-mark"><ShoppingBag size={24} /></div><h2>{title}</h2>{detail && <p>{detail}</p>}<Link className="button button-outline" to={to}>{action || t(language, 'continue')}</Link></div>
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">NOXERA</Link>{items.map((item, i) => <span key={`${item.label}-${i}`} className="crumb">{item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</span>)}</nav>
}

export function ToastViewport() {
  const [message, setMessage] = useState('')
  useEffect(() => {
    const handler = (event: Event) => {
      setMessage((event as CustomEvent<string>).detail)
      window.setTimeout(() => setMessage(''), 2600)
    }
    window.addEventListener('noxera:toast', handler)
    return () => window.removeEventListener('noxera:toast', handler)
  }, [])
  return <div className={`toast ${message ? 'toast-visible' : ''}`} role="status" aria-live="polite">{message && <><span className="toast-check">✓</span>{message}</>}</div>
}

export const notify = (message: string) => window.dispatchEvent(new CustomEvent('noxera:toast', { detail: message }))

export function StoryFrame({ image, index, title, copy, to, link, reverse = false }: { image: string; index: string; title: string; copy: string; to: string; link: string; reverse?: boolean }) {
  return <section className={`story-frame ${reverse ? 'story-reverse' : ''}`}><div className="story-image"><img loading="lazy" src={image} alt="" /><span className="story-index">{index}</span></div><div className="story-copy"><span className="eyebrow">NOXERA / JOURNAL</span><h3>{title}</h3><p>{copy}</p><TextLink to={to}>{link}</TextLink></div></section>
}
