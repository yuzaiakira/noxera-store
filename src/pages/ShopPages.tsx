import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowDownUp, Check, ChevronDown, Heart, Minus, Plus, Scale, SlidersHorizontal, Star, Trash2, Truck, X } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { categoryById, categories, products, productsForCategory } from '../data/catalog'
import { asset } from '../assets'
import { DEMO_COUPON, summarizeCart } from '../commerce'
import { brandName, description, formatPrice, normalizeDigits, productName, t } from '../i18n'
import { useStore } from '../store'
import type { Product } from '../types'
import { Breadcrumb, Button, DirectionArrow, EmptyState, PageHeading, ProductGrid, SectionHeading, notify } from '../components/ui'

function SortSelect({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const current = options.find((option) => option.value === value) ?? options[0]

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

  return <div className={`sort-select${open ? ' is-open' : ''}`} ref={rootRef}>
    <button
      type="button"
      className="sort-select-trigger"
      aria-label={label}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={listId}
      onClick={() => setOpen((value) => !value)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          setOpen(true)
        }
      }}
    >
      <ArrowDownUp size={15} />
      <span>{current?.label}</span>
      <ChevronDown size={13} />
    </button>
    {open && <ul className="sort-select-menu" id={listId} role="listbox" aria-label={label}>
      {options.map((option) => (
        <li key={option.value} role="presentation">
          <button
            type="button"
            role="option"
            aria-selected={option.value === value}
            onClick={() => { onChange(option.value); setOpen(false) }}
          >
            {option.label}
            {option.value === value && <Check size={13} />}
          </button>
        </li>
      ))}
    </ul>}
  </div>
}

export function ProductsPage({ mode = 'all' }: { mode?: 'all' | 'offers' | 'new' }) {
  const language = useStore((s) => s.language)
  const [params] = useSearchParams()
  const query = params.get('q')?.trim().toLowerCase() || ''
  const [brands, setBrands] = useState<string[]>([])
  const [maxPrice, setMaxPrice] = useState(240000000)
  const [sort, setSort] = useState('featured')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const source = mode === 'offers' ? products.filter((p) => p.previousPrice) : mode === 'new' ? products.filter((p) => p.fresh || p.id === 's25-ultra' || p.id === 'zenbook-s16') : products
  const allBrands = [...new Set(source.map((p) => language === 'fa' ? p.brand : p.brandEn))].sort()
  let filtered = source.filter((product) => {
    const title = `${productName(language, product)} ${brandName(language, product)} ${description(language, product)}`.toLowerCase()
    return (!query || title.includes(query)) && (!brands.length || brands.includes(language === 'fa' ? product.brand : product.brandEn)) && product.price <= maxPrice && (!availableOnly || product.available)
  })
  if (sort === 'price-asc') filtered = [...filtered].sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') filtered = [...filtered].sort((a, b) => b.price - a.price)
  if (sort === 'rating') filtered = [...filtered].sort((a, b) => b.rating - a.rating)
  if (sort === 'newest') filtered = [...filtered].sort((a, b) => Number(Boolean(b.fresh)) - Number(Boolean(a.fresh)))
  const title = mode === 'offers' ? t(language, 'offers') : mode === 'new' ? t(language, 'new') : query ? `${language === 'fa' ? 'نتایج جست‌وجو برای' : 'Search results for'} «${params.get('q')}»` : t(language, 'all')
  const headingCopy = mode === 'offers' ? (language === 'fa' ? 'انتخاب‌هایی با قیمتی بهتر، برای فرصتی کوتاه.' : 'Thoughtful choices at a more considered price, for a little while.') : mode === 'new' ? (language === 'fa' ? 'تازه‌ترین فناوری‌هایی که ارزش یک نگاه دقیق را دارند.' : 'The latest pieces, selected for a closer look.') : (language === 'fa' ? 'انتخابی سنجیده از فناوری‌های روز؛ برای کار، خانه و مسیر.' : 'A considered selection of technology for work, home and the everyday in between.')
  const toggleBrand = (brand: string) => setBrands((list) => list.includes(brand) ? list.filter((b) => b !== brand) : [...list, brand])
  const reset = () => { setBrands([]); setMaxPrice(240000000); setAvailableOnly(false); setSort('featured') }
  const sortOptions = language === 'fa'
    ? [{ value: 'featured', label: 'پیشنهاد نُکسرا' }, { value: 'newest', label: 'تازه‌ترین' }, { value: 'price-asc', label: 'قیمت: کم به زیاد' }, { value: 'price-desc', label: 'قیمت: زیاد به کم' }, { value: 'rating', label: 'بالاترین امتیاز' }]
    : [{ value: 'featured', label: 'Noxera selection' }, { value: 'newest', label: 'Newest' }, { value: 'price-asc', label: 'Price: low to high' }, { value: 'price-desc', label: 'Price: high to low' }, { value: 'rating', label: 'Top rated' }]
  return <div className="shop-page page-gutter">
    <Breadcrumb items={[{ label: title }]} />
    <PageHeading eyebrow={mode === 'offers' ? 'A BETTER MOMENT' : mode === 'new' ? 'JUST ARRIVED' : 'THE NOXERA COLLECTION'} title={title} description={headingCopy} action={<span className="catalog-count">{filtered.length.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-US')} {language === 'fa' ? 'محصول' : 'pieces'}</span>} />
    {mode === 'all' && !query && <div className="category-chips">{categories.map((category) => <Link key={category.id} to={`/category/${category.id}`}><span>{language === 'fa' ? category.fa : category.en}</span><span>↗</span></Link>)}</div>}
    <div className="catalog-toolbar"><button className="filter-trigger" onClick={() => setFilterOpen(true)}><SlidersHorizontal size={16} />{t(language, 'filter')}<span>{brands.length + Number(availableOnly) + Number(maxPrice < 240000000) || ''}</span></button><div className="catalog-toolbar-right"><span>{language === 'fa' ? 'نمایش' : 'Showing'} {filtered.length} {language === 'fa' ? 'نتیجه' : 'results'}</span><SortSelect label={t(language, 'sort')} value={sort} options={sortOptions} onChange={setSort} /></div></div>
    <div className="catalog-layout"><aside className="filter-sidebar"><FilterPanel language={language} brands={allBrands} selectedBrands={brands} toggleBrand={toggleBrand} maxPrice={maxPrice} setMaxPrice={setMaxPrice} availableOnly={availableOnly} setAvailableOnly={setAvailableOnly} reset={reset} /></aside>
      {filtered.length ? <ProductGrid items={filtered} /> : <div className="catalog-no-results"><span className="eyebrow">NOXERA / SEARCH</span><h2>{t(language, 'noResults')}</h2><p>{language === 'fa' ? 'فیلترها را تغییر دهید یا دوباره جست‌وجو کنید.' : 'Try changing a filter or searching for something else.'}</p><Button variant="outline" onClick={reset}>{t(language, 'clear')}</Button></div>}
    </div>
    <AnimatePresence>{filterOpen && <motion.div className="filter-overlay" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setFilterOpen(false) }}><motion.div className="filter-drawer" role="dialog" aria-modal="true" aria-label={t(language, 'filter')} initial={{ x: language === 'fa' ? '100%' : '-100%' }} animate={{ x: 0 }} exit={{ x: language === 'fa' ? '100%' : '-100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}><div className="filter-drawer-top"><h2>{t(language, 'filter')}</h2><button className="icon-button" aria-label={t(language, 'close')} onClick={() => setFilterOpen(false)}><X /></button></div><FilterPanel language={language} brands={allBrands} selectedBrands={brands} toggleBrand={toggleBrand} maxPrice={maxPrice} setMaxPrice={setMaxPrice} availableOnly={availableOnly} setAvailableOnly={setAvailableOnly} reset={reset} /><button className="button button-primary full-button" onClick={() => setFilterOpen(false)}>{t(language, 'apply')} · {filtered.length}</button></motion.div></motion.div>}</AnimatePresence>
  </div>
}

function FilterPanel({ language, brands, selectedBrands, toggleBrand, maxPrice, setMaxPrice, availableOnly, setAvailableOnly, reset }: { language: 'fa'|'en'; brands: string[]; selectedBrands: string[]; toggleBrand: (brand: string) => void; maxPrice: number; setMaxPrice: (v: number) => void; availableOnly: boolean; setAvailableOnly: (v: boolean) => void; reset: () => void }) {
  return <div className="filter-panel"><div className="filter-panel-heading"><span className="eyebrow">REFINE YOUR SEARCH</span><button onClick={reset}>{t(language, 'clear')}</button></div><section className="filter-group"><h2>{t(language, 'brand')}</h2><div className="brand-filter">{brands.map((brand) => <label key={brand}><input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} /><span className="custom-check"><Check size={12} /></span>{brand}</label>)}</div></section><section className="filter-group"><h2>{t(language, 'price')}</h2><div className="price-filter-value">{language === 'fa' ? 'تا ' : 'Up to '}{formatPrice(maxPrice, language)}</div><input className="range-input" type="range" min={5000000} max={240000000} step={1000000} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} aria-label={language === 'fa' ? 'حداکثر قیمت' : 'Maximum price'} /><div className="range-ends"><span>{formatPrice(5000000, language)}</span><span>{formatPrice(240000000, language)}</span></div></section><section className="filter-group"><label className="stock-filter"><input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} /><span className="custom-check"><Check size={12} /></span>{language === 'fa' ? 'فقط کالاهای موجود' : 'In-stock only'}</label></section></div>
}

export function CategoryPage() {
  const { slug = '' } = useParams()
  const language = useStore((s) => s.language)
  const category = categoryById(slug)
  const [sort, setSort] = useState('featured')
  if (!category) return <NotFoundShop />
  const list = productsForCategory(category.id)
  const sorted = sort === 'price' ? [...list].sort((a, b) => a.price - b.price) : list
  const sortOptions = language === 'fa'
    ? [{ value: 'featured', label: 'پیشنهاد نُکسرا' }, { value: 'price', label: 'قیمت: کم به زیاد' }]
    : [{ value: 'featured', label: 'Noxera selection' }, { value: 'price', label: 'Price: low to high' }]
  return <div className="shop-page page-gutter"><Breadcrumb items={[{ label: t(language, 'categories'), to: '/products' }, { label: language === 'fa' ? category.fa : category.en }]} />
    <section className="category-hero"><img src={asset(`assets/category-heroes/${category.id}.webp`)} alt="" /><div className="category-hero-gradient" /><div className="category-hero-frame" aria-hidden="true"><span /><span /><span /><span /></div><div className="category-hero-copy"><span className="eyebrow">NOXERA / {String(categories.indexOf(category) + 1).padStart(2, '0')}</span><h1>{language === 'fa' ? category.fa : category.en}</h1><p>{language === 'fa' ? category.descriptionFa : category.descriptionEn}</p><span className="category-count">{list.length} {language === 'fa' ? 'انتخاب' : 'considered pieces'}</span></div></section>
    <div className="catalog-toolbar"><span>{language === 'fa' ? 'مجموعه‌ای از انتخاب‌های دقیق' : 'A collection of considered choices'}</span><SortSelect label={t(language, 'sort')} value={sort} options={sortOptions} onChange={setSort} /></div>
    <ProductGrid items={sorted} />
  </div>
}

export function SearchPage() {
  const [params] = useSearchParams()
  const value = params.get('q') || ''
  const language = useStore((s) => s.language)
  const needle = value.toLowerCase()
  const matches = products.filter((p) => `${p.name} ${p.nameEn} ${p.brand} ${p.brandEn} ${p.description} ${p.descriptionEn}`.toLowerCase().includes(needle))
  return <div className="shop-page page-gutter"><Breadcrumb items={[{ label: t(language, 'search') }]} /><PageHeading eyebrow="NOXERA / SEARCH" title={language === 'fa' ? <>جست‌وجو برای «{value}»</> : <>Searching for “{value}”</>} description={`${matches.length} ${language === 'fa' ? 'نتیجه در مجموعه نُکسرا' : 'results in the Noxera collection'}`} />{matches.length ? <ProductGrid items={matches} /> : <EmptyState title={t(language, 'noResults')} detail={language === 'fa' ? 'نام محصول، برند یا دسته دیگری را امتحان کنید.' : 'Try another product, brand or category.'} />}</div>
}

export function ProductPage() {
  const { id = '' } = useParams()
  const product = products.find((item) => item.id === id)
  const language = useStore((s) => s.language)
  const addToCart = useStore((s) => s.addToCart)
  const addRecent = useStore((s) => s.addRecent)
  const toggleWishlist = useStore((s) => s.toggleWishlist)
  const isSaved = useStore((s) => s.wishlist.includes(id))
  const compared = useStore((s) => s.compare.includes(id))
  const toggleCompare = useStore((s) => s.toggleCompare)
  const [colorIndex, setColorIndex] = useState(0)
  const [imageIndex, setImageIndex] = useState(0)
  useEffect(() => { if (product) addRecent(product.id) }, [product, addRecent])
  if (!product) return <NotFoundShop />
  const color = language === 'fa' ? product.colors[colorIndex] || product.colors[0] || '' : ['Titanium', 'Graphite', 'Silver'][colorIndex] || 'Titanium'
  const colorOptions = language === 'fa' ? product.colors : ['Titanium', 'Graphite', 'Silver']
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4)
  const galleryClass = ['gallery-main', 'gallery-shift-left', 'gallery-shift-right'][imageIndex]
  return <div className="product-detail page-gutter"><Breadcrumb items={[{ label: language === 'fa' ? categoryById(product.category)?.fa || '' : categoryById(product.category)?.en || '', to: `/category/${product.category}` }, { label: productName(language, product) }]} />
    <div className="product-detail-grid"><div className="product-gallery"><div className={`gallery-main ${galleryClass}`}><img src={product.image} alt={productName(language, product)} /><span className="gallery-serial">NOXERA / {product.id.toUpperCase()}</span><div className="gallery-count">0{imageIndex + 1} / 03</div></div><div className="gallery-thumbs">{[0,1,2].map((index) => <button key={index} className={imageIndex === index ? 'active' : ''} onClick={() => setImageIndex(index)} aria-label={`${language === 'fa' ? 'تصویر' : 'Image'} ${index + 1}`}><img src={product.image} alt="" style={{ objectPosition: `${50 + (index - 1) * 12}% center` }} /></button>)}<span>{language === 'fa' ? 'برای دیدن، انتخاب کنید' : 'Select to explore'}</span></div></div>
      <div className="product-detail-copy"><span className="eyebrow">{brandName(language, product)} / NOXERA SELECT</span><h1>{productName(language, product)}</h1><p className="detail-description">{description(language, product)}</p><div className="detail-rating"><span><Star size={15} fill="currentColor" />{product.rating}</span><span>{product.reviews} {t(language, 'reviews')}</span><span className={product.available ? 'available-mark' : 'unavailable-mark'}>{product.available ? t(language, 'stock') : t(language, 'unavailable')}</span></div>
        <div className="detail-price-block"><div className="detail-price">{formatPrice(product.price, language)}</div>{product.previousPrice && <div className="detail-old-price">{formatPrice(product.previousPrice, language)} <span>{language === 'fa' ? 'قیمت قبل' : 'was'}</span></div>}</div>
        <div className="detail-color"><div><span>{t(language, 'color')}</span><span>{color}</span></div><div className="color-swatches">{colorOptions.map((choice, index) => <button key={choice} className={colorIndex === index ? 'active' : ''} onClick={() => setColorIndex(index)} aria-label={choice} title={choice}><span style={{ background: ['#b2aaa0','#292b2f','#dedbd5'][index] }} /></button>)}</div></div>
        <div className="detail-ctas"><Button onClick={() => { addToCart(product.id, color); notify(t(language, 'addedToBag')) }} disabled={!product.available}>{product.available ? t(language, 'add') : t(language, 'unavailable')}<DirectionArrow lang={language} diagonal /></Button><button className={`button button-outline detail-save ${isSaved ? 'saved' : ''}`} onClick={() => toggleWishlist(product.id)}><Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />{t(language, 'wishlist')}</button><button className={`button button-outline detail-save ${compared ? 'saved' : ''}`} aria-pressed={compared} onClick={() => { if (!compared && useStore.getState().compare.length >= 4) { notify(t(language, 'compareLimit')); return } toggleCompare(product.id); notify(compared ? t(language, 'removedFromCompare') : t(language, 'addedToCompare')) }}>{compared ? <Check size={16} /> : <Scale size={16} />}{compared ? t(language, 'inCompare') : t(language, 'compare')}</button></div>
        <div className="detail-services"><div><Truck size={17} /><span>{t(language, 'delivery')}<small>{language === 'fa' ? 'ارسال از ۲ تا ۴ روز کاری' : 'Usually ships in 2–4 business days'}</small></span></div><div><Star size={17} /><span>{t(language, 'warranty')}<small>{language === 'fa' ? 'تضمین اصالت، با امکان بازگشت' : 'Authenticity and an easy return window'}</small></span></div></div>
        <div className="specification-block"><div className="spec-heading"><h2>{t(language, 'details')}</h2><span>SPEC / {product.specs.length.toString().padStart(2,'0')}</span></div>{product.specs.map(([label, value]) => <div className="spec-row" key={label}><span>{label}</span><b>{value}</b></div>)}</div>
      </div></div>
    <section className="product-long-description"><span className="eyebrow">A CLOSER LOOK</span><h2>{language === 'fa' ? 'ساخته‌شده برای شیوه زندگی شما.' : 'Made to move with your life.'}</h2><p>{language === 'fa' ? `${description(language, product)} انتخاب درست، فقط درباره مشخصات نیست؛ درباره حسی است که هر روز با شما می‌ماند. ما این محصول را به‌دلیل تعادل میان کیفیت ساخت، کارایی و تجربه استفاده انتخاب کرده‌ایم.` : `${description(language, product)} The right choice is more than a list of specifications. It is the feeling that stays with you every day. We selected this piece for its balance of craft, capability and everyday experience.`}</p><Link to="/shipping" className="detail-info-link">{t(language, 'shippingInfo')} <DirectionArrow lang={language} /></Link></section>
    {related.length > 0 && <section className="detail-related"><SectionHeading eyebrow={language === 'fa' ? 'در همین انتخاب' : 'IN THE SAME EDIT'} title={language === 'fa' ? 'شاید این‌ها را هم بپسندید' : 'You may also like'} /><ProductGrid items={related} /></section>}
  </div>
}

export function WishlistPage() {
  const language = useStore((s) => s.language)
  const wishlist = useStore((s) => s.wishlist)
  const list = products.filter((p) => wishlist.includes(p.id))
  return <div className="shop-page page-gutter"><Breadcrumb items={[{ label: t(language, 'wishlist') }]} /><PageHeading eyebrow="YOUR NOXERA EDIT" title={t(language, 'wishlist')} description={language === 'fa' ? 'انتخاب‌هایی که می‌خواهید برای روزی دیگر نگه دارید.' : 'A few pieces you would like to come back to.'} />{list.length ? <ProductGrid items={list} /> : <EmptyState title={language === 'fa' ? 'فهرست شما هنوز خالی است.' : 'Your saved list is waiting.'} detail={language === 'fa' ? 'روی قلب کنار هر محصول بزنید تا اینجا نگه داشته شود.' : 'Tap the heart beside a product to keep it here.'} />}</div>
}

export function ComparePage() {
  const language = useStore((s) => s.language)
  const ids = useStore((s) => s.compare)
  const toggleCompare = useStore((s) => s.toggleCompare)
  const items = products.filter((product) => ids.includes(product.id))
  const rows = [
    [language === 'fa' ? 'برند' : 'Brand', (p: Product) => brandName(language, p)],
    [t(language, 'price'), (p: Product) => formatPrice(p.price, language)],
    [t(language, 'rating'), (p: Product) => `${p.rating} / ۵`],
    [t(language, 'stock'), (p: Product) => p.available ? t(language, 'stock') : t(language, 'unavailable')],
    ...Array.from({ length: Math.max(0, ...items.map((p) => p.specs.length)) }, (_, i) => [language === 'fa' ? `مشخصه ${i + 1}` : `Detail ${i + 1}`, (p: Product) => p.specs[i] ? `${p.specs[i][0]} · ${p.specs[i][1]}` : '—'] as [string, (p: Product) => string]),
  ] as [string, (p: Product) => string][]
  return <div className="shop-page page-gutter"><Breadcrumb items={[{ label: t(language, 'compare') }]} /><PageHeading eyebrow="SIDE BY SIDE" title={t(language, 'compare')} description={language === 'fa' ? 'تا چهار محصول را کنار هم ببینید و انتخاب را ساده‌تر کنید.' : 'See up to four products side by side and make your next choice clearer.'} />{items.length ? <div className="compare-table-wrap"><div className="compare-table"><div className="compare-label-cell">{language === 'fa' ? 'بررسی انتخاب‌ها' : 'COMPARE DETAILS'}</div>{items.map((p) => <div className="compare-product" key={p.id}><button className="compare-remove" onClick={() => toggleCompare(p.id)} aria-label={t(language, 'remove')}><X size={15} /></button><Link to={`/product/${p.id}`}><img src={p.image} alt="" /><span>{brandName(language, p)}</span><b>{productName(language, p)}</b></Link></div>)}{rows.map(([label, getValue]) => <div className="compare-row" key={label}><span>{label}</span>{items.map((p) => <b key={p.id}>{getValue(p)}</b>)}</div>)}</div></div> : <EmptyState title={language === 'fa' ? 'هنوز چیزی برای مقایسه ندارید.' : 'Nothing to compare just yet.'} detail={language === 'fa' ? 'از دکمه مقایسه روی کارت محصول کمک بگیرید.' : 'Use the compare icon on a product card to start.'} />}</div>
}

export function CartPage() {
  const language = useStore((s) => s.language)
  const cart = useStore((s) => s.cart)
  const setQuantity = useStore((s) => s.setQuantity)
  const removeFromCart = useStore((s) => s.removeFromCart)
  const coupon = useStore((s) => s.coupon)
  const setCoupon = useStore((s) => s.setCoupon)
  const [couponText, setCouponText] = useState(coupon || '')
  const list = cart.map((line) => ({ line, product: products.find((p) => p.id === line.productId) })).filter((row): row is { line: typeof cart[number]; product: Product } => Boolean(row.product))
  const { subtotal, discount, shipping, total } = summarizeCart(cart, coupon)
  const apply = (event: FormEvent) => { event.preventDefault(); if (couponText.trim().toUpperCase() === DEMO_COUPON) { setCoupon(DEMO_COUPON); notify(t(language, 'couponSuccess')) } else { setCoupon(null); notify(t(language, 'couponError')) } }
  return <div className="shop-page page-gutter"><Breadcrumb items={[{ label: t(language, 'cart') }]} /><PageHeading eyebrow="YOUR SELECTION" title={t(language, 'cart')} description={language === 'fa' ? 'هر چیزی که برای روز بعدتان انتخاب کرده‌اید.' : 'Everything you have chosen for what comes next.'} />{!list.length ? <EmptyState title={language === 'fa' ? 'سبد خرید شما خالی است.' : 'Your bag is taking a quiet moment.'} detail={language === 'fa' ? 'محصولی که دوست دارید را پیدا کنید و به سبد اضافه کنید.' : 'Find something you like and add it to your bag.'} /> : <div className="cart-layout"><div className="cart-lines">{list.map(({ line, product }) => <div className="cart-line" key={`${product.id}-${line.color}`}><Link className="cart-line-art" to={`/product/${product.id}`} aria-label={productName(language, product)}><img src={product.image} alt="" /></Link><div className="cart-line-info"><span className="product-brand">{brandName(language, product)}</span><Link to={`/product/${product.id}`} className="cart-line-name">{productName(language, product)}</Link><span className="cart-line-color">{t(language, 'color')}: {line.color}</span><span className="cart-line-price mobile-line-price">{formatPrice(product.price, language)}</span><div className="quantity-control"><button onClick={() => setQuantity(product.id, line.color, line.quantity - 1)} aria-label={language === 'fa' ? 'کم کردن تعداد' : 'Decrease quantity'}><Minus size={14} /></button><span>{line.quantity}</span><button onClick={() => setQuantity(product.id, line.color, line.quantity + 1)} aria-label={language === 'fa' ? 'افزایش تعداد' : 'Increase quantity'}><Plus size={14} /></button></div></div><span className="cart-line-price desktop-line-price">{formatPrice(product.price * line.quantity, language)}</span><button className="cart-remove" onClick={() => removeFromCart(product.id, line.color)} aria-label={t(language, 'remove')}><Trash2 size={16} /></button></div>)}<Link className="cart-back" to="/products"><DirectionArrow lang={language} />{t(language, 'continue')}</Link></div>
      <aside className="order-summary"><div className="summary-heading"><span className="eyebrow">ORDER SUMMARY</span><span>{list.length.toString().padStart(2,'0')} {language === 'fa' ? 'قلم' : 'items'}</span></div><div className="summary-row"><span>{t(language, 'subtotal')}</span><b>{formatPrice(subtotal, language)}</b></div>{discount > 0 && <div className="summary-row summary-discount"><span>{language === 'fa' ? 'تخفیف' : 'Discount'}</span><b>− {formatPrice(discount, language)}</b></div>}<div className="summary-row"><span>{t(language, 'shipping')}</span><b>{shipping ? formatPrice(shipping, language) : t(language, 'shippingFree')}</b></div><div className="summary-total"><span>{t(language, 'total')}</span><b>{formatPrice(total, language)}</b></div><form className="coupon-form" onSubmit={apply}><label htmlFor="coupon-code">{t(language, 'coupon')}</label><div><input id="coupon-code" value={couponText} onChange={(e) => setCouponText(e.target.value)} placeholder={t(language, 'couponHint')} /><button type="submit">{coupon ? <Check size={16} /> : t(language, 'useCode')}</button></div></form><Link className="button button-primary full-button" to="/checkout">{t(language, 'checkout')}<DirectionArrow lang={language} diagonal /></Link><p className="summary-safe">{language === 'fa' ? 'پرداخت درگاه واقعی این نسخه فعال نیست.' : 'Real payment processing is not enabled in this demo.'}</p></aside></div>}</div>
}

export function CheckoutPage() {
  const language = useStore((s) => s.language)
  const cart = useStore((s) => s.cart)
  const coupon = useStore((s) => s.coupon)
  const placeOrder = useStore((s) => s.placeOrder)
  const navigate = useNavigate()
  const items = cart.map((line) => ({ line, product: products.find((p) => p.id === line.productId) })).filter((row): row is { line: typeof cart[number]; product: Product } => Boolean(row.product))
  const { subtotal, discount, shipping, total } = summarizeCart(cart, coupon)
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '', postal: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  useEffect(() => { if (!items.length && !submitting) navigate('/cart', { replace: true }) }, [items.length, navigate, submitting])
  const update = (key: keyof typeof form, value: string) => setForm((state) => ({ ...state, [key]: value }))
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (form.name.trim().length < 3) next.name = language === 'fa' ? 'نام را کامل وارد کنید.' : 'Enter your full name.'
    const phone = normalizeDigits(form.phone).replace(/\s/g, '')
    if (!/^09\d{9}$/.test(phone)) next.phone = language === 'fa' ? 'شماره همراه باید با ۰۹ شروع شود.' : 'Enter a valid Iranian mobile number.'
    if (form.city.trim().length < 2) next.city = language === 'fa' ? 'شهر را وارد کنید.' : 'Enter your city.'
    if (form.address.trim().length < 10) next.address = language === 'fa' ? 'نشانی کامل‌تری بنویسید.' : 'Add a more complete address.'
    if (normalizeDigits(form.postal).replace(/\D/g, '').length < 5) next.postal = language === 'fa' ? 'کد پستی را بررسی کنید.' : 'Check your postal code.'
    if (!accepted) next.accepted = language === 'fa' ? 'برای ادامه، قوانین را بپذیرید.' : 'Accept the terms to continue.'
    setErrors(next)
    if (Object.keys(next).length) return
    setSubmitting(true)
    window.setTimeout(() => { const order = placeOrder(total); navigate(`/order/${order.id}`) }, 350)
  }
  if (!items.length) return null
  return <div className="shop-page page-gutter"><Breadcrumb items={[{ label: t(language, 'cart'), to: '/cart' }, { label: t(language, 'checkout') }]} /><PageHeading eyebrow="STEP 02 / 02" title={language === 'fa' ? 'اطلاعات ارسال' : 'Delivery details'} description={language === 'fa' ? 'فقط اطلاعات موردنیاز برای ارسال را وارد کنید. هیچ اطلاعات پرداختی از شما گرفته نمی‌شود.' : 'Only delivery information is needed. This demo never asks for payment credentials.'} />
    <div className="checkout-layout"><form className="checkout-form" onSubmit={submit} noValidate><div className="form-section-title"><span>01</span><h2>{language === 'fa' ? 'اطلاعات گیرنده' : 'Recipient details'}</h2></div><div className="form-grid"><FormField label={t(language, 'formName')} value={form.name} error={errors.name} onChange={(value) => update('name', value)} autoComplete="name" /><FormField label={t(language, 'formPhone')} value={form.phone} error={errors.phone} onChange={(value) => update('phone', value)} autoComplete="tel" inputMode="tel" placeholder="0912 345 6789" /><FormField label={language === 'fa' ? 'شهر' : 'City'} value={form.city} error={errors.city} onChange={(value) => update('city', value)} autoComplete="address-level2" /><FormField label={language === 'fa' ? 'کد پستی' : 'Postal code'} value={form.postal} error={errors.postal} onChange={(value) => update('postal', value)} autoComplete="postal-code" inputMode="numeric" /><FormField className="form-field-wide" label={t(language, 'formAddress')} value={form.address} error={errors.address} onChange={(value) => update('address', value)} autoComplete="street-address" textarea /></div><div className="form-section-title form-delivery-title"><span>02</span><h2>{language === 'fa' ? 'روش ارسال' : 'Delivery method'}</h2></div><div className="delivery-option"><span className="delivery-radio" /><Truck size={19} /><div><b>{language === 'fa' ? 'ارسال استاندارد' : 'Standard delivery'}</b><small>{language === 'fa' ? '۲ تا ۴ روز کاری · رایگان برای سفارش‌های بالای ۳۰ میلیون تومان' : '2–4 business days · complimentary over 30M toman'}</small></div><strong>{language === 'fa' ? 'رایگان' : 'Free'}</strong></div><label className="terms-accept"><input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /><span className="custom-check"><Check size={12} /></span><span>{language === 'fa' ? <>قوانین <Link to="/terms">نُکسرا</Link> و شرایط ارسال را می‌پذیرم.</> : <>I accept the <Link to="/terms">Noxera terms</Link> and delivery conditions.</>}</span></label>{errors.accepted && <span className="field-error">{errors.accepted}</span>}<div className="demo-checkout-note">{language === 'fa' ? 'این سفارش‌سازی آزمایشی است. اطلاعات فرم ذخیره نمی‌شود و پرداخت واقعی انجام نخواهد شد.' : 'This checkout is a simulation. Form details are not saved and no real payment is made.'}</div></form>
      <aside className="order-summary checkout-summary"><div className="summary-heading"><span className="eyebrow">YOUR ORDER</span><span>{items.length} {language === 'fa' ? 'قلم' : 'items'}</span></div><div className="checkout-items">{items.map(({ line, product }) => <div key={`${product.id}-${line.color}`}><img src={product.image} alt="" /><span><b>{productName(language, product)}</b><small>{line.quantity} × {formatPrice(product.price, language)}</small></span><b>{formatPrice(line.quantity * product.price, language)}</b></div>)}</div><div className="summary-row"><span>{t(language, 'subtotal')}</span><b>{formatPrice(subtotal, language)}</b></div>{discount > 0 && <div className="summary-row summary-discount"><span>{language === 'fa' ? 'تخفیف' : 'Discount'}</span><b>− {formatPrice(discount, language)}</b></div>}<div className="summary-row"><span>{t(language, 'shipping')}</span><b>{shipping ? formatPrice(shipping, language) : t(language, 'shippingFree')}</b></div><div className="summary-total"><span>{t(language, 'total')}</span><b>{formatPrice(total, language)}</b></div><button className="button button-primary full-button" type="submit" onClick={submit} disabled={submitting}>{submitting ? (language === 'fa' ? 'در حال ثبت…' : 'Placing order…') : (language === 'fa' ? 'ثبت سفارش آزمایشی' : 'Place demo order')}<DirectionArrow lang={language} diagonal /></button><div className="summary-safe">{language === 'fa' ? 'بدون دریافت اطلاعات کارت یا رمز عبور' : 'No card details or passwords collected'}</div></aside></div>
  </div>
}

function FormField({ label, value, error, onChange, autoComplete, inputMode, placeholder, textarea, className = '' }: { label: string; value: string; error?: string; onChange: (value: string) => void; autoComplete: string; inputMode?: 'text'|'tel'|'numeric'; placeholder?: string; textarea?: boolean; className?: string }) {
  const id = `field-${useId()}`
  return <label className={`form-field ${className}`} htmlFor={id}><span>{label}</span>{textarea ? <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} rows={3} /> : <input id={id} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} inputMode={inputMode} placeholder={placeholder} />}{error && <small className="field-error">{error}</small>}</label>
}

export function OrderSuccessPage() {
  const { id = '' } = useParams()
  const language = useStore((s) => s.language)
  const order = useStore((s) => s.orders.find((item) => item.id === id))
  if (!order) return <div className="page-gutter"><Breadcrumb items={[{ label: t(language, 'orderSuccess') }]} /><EmptyState title={language === 'fa' ? 'سفارشی با این شماره پیدا نشد.' : 'We could not find that order.'} to="/account/orders" action={t(language, 'orders')} /></div>
  return <div className="shop-page page-gutter"><Breadcrumb items={[{ label: t(language, 'cart'), to: '/cart' }, { label: t(language, 'orderSuccess') }]} /><section className="order-success"><div className="order-success-mark"><Check size={35} /></div><span className="eyebrow">NOXERA / ORDER RECEIVED</span><h1>{t(language, 'orderSuccess')}</h1><p>{language === 'fa' ? 'درخواست شما در نسخه نمایشی ثبت شده و برای آماده‌سازی قرار گرفت.' : 'Your demo request has been recorded and placed in the preparation queue.'}</p><div className="order-confirmation-grid"><div><span>{t(language, 'orderNumber')}</span><b>{order.id}</b></div><div><span>{language === 'fa' ? 'تاریخ' : 'Date'}</span><b>{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-GB', { dateStyle: 'medium' }).format(new Date(order.date))}</b></div><div><span>{t(language, 'status')}</span><b>{t(language, 'orderProcessing')}</b></div><div><span>{t(language, 'total')}</span><b>{formatPrice(order.total, language)}</b></div></div><div className="order-success-actions"><Link className="button button-primary" to={`/account/orders/${order.id}`}>{language === 'fa' ? 'جزئیات سفارش' : 'View order details'}<DirectionArrow lang={language} diagonal /></Link><Link className="button button-outline" to="/products">{t(language, 'continue')}</Link></div><small className="order-demo-caption">{t(language, 'demo')}</small></section></div>
}

function NotFoundShop() { const language = useStore((s) => s.language); return <div className="page-gutter"><Breadcrumb items={[{ label: '404' }]} /><EmptyState title={language === 'fa' ? 'این محصول را پیدا نکردیم.' : 'We could not find that product.'} detail={t(language, 'noResults')} /></div> }
