import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpLeft, ArrowUpRight, ChevronDown, Coffee, Heart, Instagram, Languages, Linkedin, Menu, Scale, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { categories } from '../data/catalog'
import { t } from '../i18n'
import { useStore } from '../store'

export function Header() {
  const language = useStore((s) => s.language)
  const setLanguage = useStore((s) => s.setLanguage)
  const cart = useStore((s) => s.cart)
  const wishlist = useStore((s) => s.wishlist)
  const compare = useStore((s) => s.compare)
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const count = cart.reduce((sum, line) => sum + line.quantity, 0)
  const previousCount = useRef(count)
  const [bagBump, setBagBump] = useState(false)
  useEffect(() => {
    if (count > previousCount.current) {
      setBagBump(true)
      const timer = window.setTimeout(() => setBagBump(false), 520)
      previousCount.current = count
      return () => window.clearTimeout(timer)
    }
    previousCount.current = count
  }, [count])
  const dirArrow = language === 'fa' ? <ArrowUpLeft size={14} /> : <ArrowUpRight size={14} />
  const goSearch = (event: FormEvent) => {
    event.preventDefault()
    const value = query.trim()
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`)
    setSearchOpen(false)
    setMobileOpen(false)
  }
  const toggleLanguage = () => {
    setLanguage(language === 'fa' ? 'en' : 'fa')
    setMobileOpen(false)
  }

  return <header className="site-header">
    <div className="announcement"><span>{language === 'fa' ? 'ارسال رایگان برای سفارش‌های بالای ۳۰ میلیون تومان' : 'Complimentary delivery on orders over 30M toman'}</span><Link to="/shipping">{language === 'fa' ? 'جزئیات' : 'Details'} {dirArrow}</Link></div>
      <div className="header-main page-gutter">
        <button className="mobile-menu-button icon-button" onClick={() => setMobileOpen((v) => !v)} aria-label={mobileOpen ? t(language, 'close') : (language === 'fa' ? 'بازکردن منو' : 'Open menu')} aria-expanded={mobileOpen}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
        <Link className="brand-lockup" to="/"><span className="brand-symbol" aria-hidden="true">N</span><span>NOXERA</span><i aria-hidden="true" /></Link>
        <nav className="desktop-nav" aria-label={language === 'fa' ? 'منوی اصلی' : 'Main navigation'}>
          <Link to="/products">{t(language, 'products')}</Link>
          <div className="nav-category-wrap"><button className="nav-link" onClick={() => setCategoriesOpen((v) => !v)} aria-expanded={categoriesOpen}>{t(language, 'categories')}<ChevronDown size={14} /></button>
            <AnimatePresence>{categoriesOpen && <motion.div className="category-menu" initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: .18 }}>
              <div className="category-menu-heading"><span className="eyebrow">{language === 'fa' ? 'انتخاب بر اساس نیاز' : 'SHOP BY INTEREST'}</span><Link to="/products" onClick={() => setCategoriesOpen(false)}>{t(language, 'all')} {dirArrow}</Link></div>
              <div className="category-menu-grid">{categories.map((category) => <Link key={category.id} to={`/category/${category.id}`} onClick={() => setCategoriesOpen(false)}><span>{language === 'fa' ? category.fa : category.en}</span><span className="category-menu-arrow">↗</span></Link>)}</div>
            </motion.div>}</AnimatePresence>
          </div>
          <Link to="/new">{t(language, 'new')}</Link><Link to="/offers">{t(language, 'offers')}</Link><Link to="/about">{t(language, 'about')}</Link>
        </nav>
        <div className="header-actions">
          <button className="icon-button language-button" onClick={toggleLanguage}><Languages size={18} aria-hidden="true" /><span>{language === 'fa' ? 'EN' : 'فا'}</span><span className="sr-only">{language === 'fa' ? 'Switch language to English' : 'تغییر زبان به فارسی'}</span></button>
          <Link className="icon-button header-account" to="/account" aria-label={t(language, 'account')}><UserRound size={19} /></Link>
          <Link className="icon-button header-saved" to="/wishlist" aria-label={t(language, 'wishlist')}><Heart size={19} />{wishlist.length > 0 && <b>{wishlist.length}</b>}</Link>
          <Link className="icon-button header-compare" to="/compare" aria-label={`${t(language, 'compare')}, ${compare.length}`}><Scale size={19} />{compare.length > 0 && <b>{compare.length}</b>}</Link>
          <Link className={`icon-button header-bag${bagBump ? ' is-bumped' : ''}`} to="/cart" aria-label={`${t(language, 'cart')}, ${count}`}><ShoppingBag size={19} />{count > 0 && <b>{count}</b>}</Link>
          <button className="icon-button mobile-search-trigger" onClick={() => setSearchOpen((v) => !v)} aria-label={t(language, 'search')}><Search size={19} /></button>
        </div>
      </div>
      <AnimatePresence>{searchOpen && <motion.div className="mobile-search-row page-gutter" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
        <SearchForm language={language} query={query} setQuery={setQuery} onSubmit={goSearch} />
      </motion.div>}</AnimatePresence>
      <AnimatePresence>{mobileOpen && <motion.nav className="mobile-nav" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }} aria-label={language === 'fa' ? 'منوی اصلی' : 'Main navigation'}>
        <div className="mobile-nav-links page-gutter"><Link onClick={() => setMobileOpen(false)} to="/products">{t(language, 'products')}<span>01</span></Link>{categories.slice(0, 6).map((c, i) => <Link onClick={() => setMobileOpen(false)} key={c.id} to={`/category/${c.id}`}>{language === 'fa' ? c.fa : c.en}<span>{String(i + 2).padStart(2, '0')}</span></Link>)}<Link onClick={() => setMobileOpen(false)} to="/offers">{t(language, 'offers')}<span>08</span></Link></div>
        <div className="mobile-nav-foot page-gutter"><Link onClick={() => setMobileOpen(false)} to="/account">{t(language, 'account')}</Link><Link onClick={() => setMobileOpen(false)} to="/compare">{t(language, 'compare')}</Link><Link onClick={() => setMobileOpen(false)} to="/account/login">{t(language, 'login')}</Link><button onClick={toggleLanguage}><Languages size={16} />{language === 'fa' ? 'English' : 'فارسی'}</button></div>
      </motion.nav>}</AnimatePresence>
      <div className="header-search-desktop page-gutter"><SearchForm language={language} query={query} setQuery={setQuery} onSubmit={goSearch} /></div>
  </header>
}

function SearchForm({ language, query, setQuery, onSubmit }: { language: 'fa' | 'en'; query: string; setQuery: (v: string) => void; onSubmit: (e: FormEvent) => void }) {
  return <form className="search-form" onSubmit={onSubmit} role="search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t(language, 'searchPlaceholder')} aria-label={t(language, 'search')} /><button type="submit" aria-label={t(language, 'search')}>{language === 'fa' ? 'جست‌وجو' : 'Search'}</button></form>
}

function TelegramIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21.4 4.6 3.8 11.3c-.9.3-.8 1.5.1 1.7l4.6 1.4 1.8 5.4c.3.8 1.2 1 1.7.4l2.5-2.8 4.7 3.5c.6.5 1.5.1 1.7-.6l2.3-14.4c.2-1-.8-1.7-1.8-1.3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="m8.4 14.3 8.9-6.5-6.7 7.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

export function Footer() {
  const language = useStore((s) => s.language)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const subscribe = (event: FormEvent) => { event.preventDefault(); if (email.includes('@')) setSubscribed(true) }
  const links: { title: string; rows: [string, string][] }[] = [
    { title: language === 'fa' ? 'خرید' : 'Shop', rows: [[t(language, 'products'), '/products'], [t(language, 'new'), '/new'], [t(language, 'offers'), '/offers'], [t(language, 'compare'), '/compare']] },
    { title: language === 'fa' ? 'راهنما' : 'Help', rows: [[t(language, 'contact'), '/contact'], [t(language, 'faq'), '/faq'], [t(language, 'shippingInfo'), '/shipping'], [t(language, 'account'), '/account'], [t(language, 'login'), '/account/login']] },
    { title: language === 'fa' ? 'نُکسرا' : 'Noxera', rows: [[t(language, 'about'), '/about'], [t(language, 'terms'), '/terms'], [t(language, 'privacy'), '/privacy']] },
  ]
  return <footer className="site-footer"><div className="footer-top page-gutter"><div className="footer-brand"><Link className="brand-lockup" to="/"><span className="brand-symbol" aria-hidden="true">N</span><span>NOXERA</span><i aria-hidden="true" /></Link><p>{language === 'fa' ? 'فناوری خوب، انتخابی آگاهانه است.' : 'Good technology is a considered choice.'}</p><div className="footer-social"><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={15} aria-hidden="true" /></a><a href="https://t.me" target="_blank" rel="noopener noreferrer" aria-label="Telegram"><TelegramIcon /></a><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={15} aria-hidden="true" /></a></div></div>
      <div className="footer-links">{links.map((group) => <div key={group.title}><h2>{group.title}</h2>{group.rows.map(([label, href]) => <Link key={href} to={href}>{label}</Link>)}</div>)}</div>
      <div className="footer-news"><span className="eyebrow">NOXERA LETTER</span><h2>{t(language, 'newsletter')}</h2><p>{language === 'fa' ? 'محصولات تازه، راهنمای انتخاب و داستان‌های کوتاه. فقط گاهی.' : 'New pieces, thoughtful guides and small stories. Only now and then.'}</p><form onSubmit={subscribe}><label className="sr-only" htmlFor="newsletter-email">{t(language, 'email')}</label><input id="newsletter-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t(language, 'email')} required /><button type="submit" aria-label={t(language, 'subscribe')}>{subscribed ? '✓' : (language === 'fa' ? 'عضویت' : 'Join')}</button></form>{subscribed && <span className="newsletter-success">{language === 'fa' ? 'ثبت نمایشی شد؛ ایمیلی ارسال نشد.' : 'Demo signup stored locally; no email was sent.'}</span>}</div>
    </div><div className="footer-bottom page-gutter"><span>© ۲۰۲۶ NOXERA STUDIO</span><p className="copyright" aria-label="Made with love and a little coffee by Akira.">Made with <Heart className="copyright-heart" size={13} fill="currentColor" aria-hidden="true" /> and a little <Coffee className="copyright-coffee" size={13} aria-hidden="true" /> by <a href="https://yuzaiakira.github.io" target="_blank" rel="noopener noreferrer">Akira</a>.</p><span>Tehran · 35°41′N</span></div></footer>
}
