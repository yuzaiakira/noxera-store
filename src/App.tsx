import { Suspense, lazy, useEffect } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Footer, Header } from './components/SiteChrome'
import { ToastViewport } from './components/ui'
import { motionTokens } from './motion'
import { useStore } from './store'

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })))
const ProductsPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.ProductsPage })))
const CategoryPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.CategoryPage })))
const ProductPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.ProductPage })))
const SearchPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.SearchPage })))
const ComparePage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.ComparePage })))
const WishlistPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.WishlistPage })))
const CartPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.CartPage })))
const CheckoutPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.CheckoutPage })))
const OrderSuccessPage = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.OrderSuccessPage })))
const AccountPages = lazy(() => import('./pages/AccountPages'))
const InfoPages = lazy(() => import('./pages/InfoPages'))

function ScrollAndLocale() {
  const location = useLocation()
  const language = useStore((s) => s.language)
  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr'
    document.title = language === 'fa' ? 'نُکسرا — انتخابی فراتر از روزمره' : 'NOXERA — Make room for better'
  }, [language])
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }) }, [location.pathname, location.search])
  return null
}

function RouteContent() {
  const location = useLocation()
  return <AnimatePresence mode="wait" initial={false}><motion.div key={location.pathname} data-testid="route-content" data-route={location.pathname} className="route-transition" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: motionTokens.duration.route, ease: 'easeOut' }}>
    <Suspense fallback={<div className="route-loading"><span className="loader-ring" />NOXERA</div>}>
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/offers" element={<ProductsPage mode="offers" />} />
        <Route path="/new" element={<ProductsPage mode="new" />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order/:id" element={<OrderSuccessPage />} />
        <Route path="/account/login" element={<AccountPages mode="login" />} />
        <Route path="/account/register" element={<AccountPages mode="register" />} />
        <Route path="/account" element={<AccountPages mode="dashboard" />} />
        <Route path="/account/profile" element={<AccountPages mode="profile" />} />
        <Route path="/account/orders" element={<AccountPages mode="orders" />} />
        <Route path="/account/orders/:id" element={<AccountPages mode="order" />} />
        <Route path="/about" element={<InfoPages mode="about" />} />
        <Route path="/contact" element={<InfoPages mode="contact" />} />
        <Route path="/faq" element={<InfoPages mode="faq" />} />
        <Route path="/shipping" element={<InfoPages mode="shipping" />} />
        <Route path="/terms" element={<InfoPages mode="terms" />} />
        <Route path="/privacy" element={<InfoPages mode="privacy" />} />
        <Route path="*" element={<InfoPages mode="not-found" />} />
      </Routes>
    </Suspense>
  </motion.div></AnimatePresence>
}

function SiteLayout() {
  return <><ScrollAndLocale /><Header /><main id="main-content"><RouteContent /></main><Footer /><ToastViewport /></>
}

export default function App() {
  return <MotionConfig reducedMotion="user"><HashRouter><SiteLayout /></HashRouter></MotionConfig>
}
