import { mkdirSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const screenshots = 'artifacts/visual-review'
mkdirSync(screenshots, { recursive: true })

const pageUrl = (path: string) => `/#${path}`
const safeName = (path: string) => path === '/' ? 'home' : path.slice(1).replace(/[^a-z0-9]+/gi, '-')

test('homepage fits the required mobile, tablet and desktop widths', async ({ page }) => {
  const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920]
  await page.goto(pageUrl('/'))
  await expect(page.locator('.hero h1')).toBeVisible()
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 760 ? 850 : 980 })
    await expect(page.locator('.hero h1')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(1)
    if ([320, 375, 390, 430, 768, 1024, 1440, 1920].includes(width)) {
      await page.screenshot({ path: `${screenshots}/home-${width}.png`, animations: 'disabled' })
    }
  }
})

test('all required storefront routes render and key pages have visual captures', async ({ page }) => {
  const browserErrors: string[] = []
  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('net::ERR_NETWORK_CHANGED')) browserErrors.push(message.text())
  })
  const routes = [
    '/', '/products', '/category/smartphones', '/product/s25-ultra', '/search?q=iphone',
    '/compare', '/wishlist', '/offers', '/new', '/cart', '/checkout', '/order/NX-583104',
    '/account/login', '/account/register', '/account', '/account/profile', '/account/orders',
    '/account/orders/NX-583104', '/about', '/contact', '/faq', '/shipping', '/terms', '/privacy', '/noxera-missing-page',
  ]
  await page.goto(pageUrl('/product/s25-ultra'))
  await page.locator('.detail-ctas > button').first().click()
  await page.locator('.detail-save').nth(0).click()
  await page.locator('.detail-save').nth(1).click()
  await page.locator('.detail-save').nth(0).click()
  await page.locator('.detail-save').nth(1).click()
  await expect(page.getByRole('status')).toHaveText('')
  for (const route of routes) {
    await page.goto(pageUrl(route))
    await expect(page.getByTestId('route-content')).toHaveAttribute('data-route', route.split('?')[0])
    await expect(page.locator('main h1').first(), `heading for ${route}`).toBeVisible()
    await expect(page.getByTestId('route-content')).toHaveCSS('opacity', '1')
    await expect(page.locator('.site-header .brand-lockup')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.mouse.move(0, 0)
    await page.screenshot({ path: `${screenshots}/desktop-${safeName(route)}.png`, animations: 'disabled' })
  }
  const brokenImages = await page.locator('img').evaluateAll(async (images) => {
    for (const image of images) image.loading = 'eager'
    await Promise.all(images.map((image) => image.decode().catch(() => undefined)))
    return images.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.src)
  })
  expect(brokenImages).toEqual([])
  await page.setViewportSize({ width: 390, height: 844 })
  for (const route of ['/', '/category/smartphones', '/product/s25-ultra', '/cart', '/checkout', '/account/login', '/about', '/faq']) {
    await page.goto(pageUrl(route))
    await expect(page.getByTestId('route-content')).toHaveAttribute('data-route', route)
    await expect(page.locator('main h1').first()).toBeVisible()
    if (route === '/checkout') await expect(page.locator('.checkout-form')).toBeVisible()
    await expect(page.getByTestId('route-content')).toHaveCSS('opacity', '1')
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.mouse.move(0, 0)
    await page.screenshot({ path: `${screenshots}/mobile-${safeName(route)}.png`, animations: 'disabled' })
  }
  expect(browserErrors).toEqual([])
})

test('search, product actions, filters, cart, coupon and simulated checkout work', async ({ page }) => {
  await page.goto(pageUrl('/products'))
  await page.locator('.header-search-desktop input').fill('Sony')
  await page.locator('.header-search-desktop input').press('Enter')
  await expect(page).toHaveURL(/#\/search\?q=Sony/)
  await expect(page.locator('.product-card')).toHaveCount(3)

  await page.goto(pageUrl('/products'))
  await expect(page.getByTestId('route-content')).toHaveAttribute('data-route', '/products')
  await expect(page.locator('.product-card').first()).toBeVisible()
  const unfilteredCount = await page.locator('.product-card').count()
  await page.locator('.filter-sidebar .range-input').evaluate((range: HTMLInputElement) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(range, '50000000')
    range.dispatchEvent(new Event('input', { bubbles: true }))
    range.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await expect.poll(() => page.locator('.product-card').count()).toBeLessThan(unfilteredCount)
  expect(await page.locator('.product-card').count()).toBeGreaterThan(0)
  await page.locator('.filter-trigger').click()
  const drawer = page.getByRole('dialog')
  await expect(drawer).toBeVisible()
  await drawer.locator('.brand-filter label').first().click()
  await drawer.getByRole('button', { name: /اعمال فیلتر/ }).click()
  await expect(page.locator('.product-card').first()).toBeVisible()

  await page.goto(pageUrl('/product/s25-ultra'))
  await page.locator('.gallery-thumbs button').nth(1).click()
  await expect(page.locator('.gallery-main')).toHaveClass(/gallery-shift-left/)
  await page.locator('.detail-ctas > button').first().click()
  await page.locator('.detail-save').nth(0).click()
  await page.locator('.detail-save').nth(1).click()
  await page.goto(pageUrl('/wishlist'))
  await expect(page.locator('.product-card')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.product-card')).toHaveCount(1)
  await page.goto(pageUrl('/compare'))
  await expect(page.locator('.compare-product')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.compare-product')).toHaveCount(1)
  await page.goto(pageUrl('/cart'))
  await expect(page.locator('.cart-line')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.cart-line')).toHaveCount(1)
  await page.getByRole('button', { name: 'افزایش تعداد' }).click()
  await page.locator('#coupon-code').fill('NOXERA10')
  await page.getByRole('button', { name: 'اعمال کد' }).click()
  await expect(page.getByRole('status')).toContainText('کد تخفیف با موفقیت اعمال شد')
  await page.getByRole('link', { name: /ادامه و ثبت سفارش/ }).click()
  await expect(page.locator('.checkout-form')).toBeVisible()
  await page.locator('.checkout-summary button.button-primary').click()
  await expect(page.getByText('نام را کامل وارد کنید.')).toBeVisible()
  await page.locator('input[autocomplete="name"]').fill('مینا رضایی')
  await page.locator('input[autocomplete="tel"]').fill('۰۹۱۲۱۲۳۴۵۶۷')
  await page.locator('input[autocomplete="address-level2"]').fill('تهران')
  await page.locator('input[autocomplete="postal-code"]').fill('۱۲۳۴۵۶۷۸۹۰')
  await page.locator('textarea[autocomplete="street-address"]').fill('تهران، خیابان ولیعصر، پلاک ۲۵')
  await page.locator('.terms-accept input').check({ force: true })
  await page.locator('.checkout-summary button.button-primary').click()
  await expect(page).toHaveURL(/#\/order\/NX-\d+/)
  await expect(page.locator('.order-success h1')).toBeVisible()
  await page.reload()
  await expect(page.locator('.order-success h1')).toBeVisible()
})

test('language switching changes the document direction and labels', async ({ page }) => {
  await page.goto(pageUrl('/'))
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await page.locator('.language-button').click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.locator('.hero h1')).toContainText('Make room')
  await expect(page.getByRole('link', { name: 'Products' }).first()).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.locator('.hero h1')).toContainText('Make room')
  await page.screenshot({ path: `${screenshots}/home-en-1440.png`, animations: 'disabled' })
})

test('major storefront landmarks pass the automated accessibility scan', async ({ page }) => {
  await page.goto(pageUrl('/product/s25-ultra'))
  await page.locator('.detail-ctas > button').first().click()
  const routes = ['/', '/products', '/category/smartphones', '/product/s25-ultra', '/search?q=iphone', '/compare', '/wishlist', '/offers', '/new', '/cart', '/checkout', '/order/NX-583104', '/account/login', '/account/register', '/account', '/account/profile', '/account/orders', '/account/orders/NX-583104', '/about', '/contact', '/faq', '/shipping', '/terms', '/privacy']
  for (const route of routes) {
    await page.goto(pageUrl(route))
    await expect(page.getByTestId('route-content')).toHaveAttribute('data-route', route.split('?')[0])
    const readySelector = route === '/' ? '.hero h1' : route.startsWith('/category/') ? '.category-hero h1' : route.startsWith('/product/') ? '.product-detail-copy h1' : route.startsWith('/search') ? '.shop-page > .page-heading h1' : route === '/compare' ? '.shop-page > .page-heading h1' : route === '/wishlist' ? '.shop-page > .page-heading h1' : route === '/offers' || route === '/new' || route === '/products' ? '.shop-page > .page-heading h1' : route === '/cart' ? '.shop-page > .page-heading h1' : route === '/checkout' ? '.checkout-form' : route.startsWith('/order/') ? '.order-success h1' : route.startsWith('/account/login') || route.startsWith('/account/register') ? '.auth-editorial h1' : route === '/account' ? '.account-overview' : route === '/account/profile' ? '.profile-form' : route === '/account/orders' ? '.order-list-panel' : route.startsWith('/account/orders/') ? '.order-detail-layout' : route === '/about' ? '.about-hero h1' : route === '/contact' ? '.contact-layout' : route === '/faq' ? '.faq-layout' : route === '/shipping' ? '.shipping-intro' : '.document-layout'
    await expect(page.locator(readySelector), `page content for ${route}`).toBeVisible()
    await expect(page.getByTestId('route-content')).toHaveCSS('opacity', '1')
    const productCards = page.locator('.product-card')
    const productCount = await productCards.count()
    if (productCount) {
      await productCards.first().scrollIntoViewIfNeeded()
      await expect(productCards.first()).toHaveCSS('opacity', '1')
    }
    if (productCount >= 3) await expect(productCards.nth(2)).toHaveCSS('opacity', '1')
    const report = await new AxeBuilder({ page }).analyze()
    const violations = report.violations.map((violation) => `${violation.id}: ${violation.help} | ${violation.nodes.map((node) => `${node.target.join(',')} ${node.failureSummary}`).join('; ')}`)
    expect(violations, `accessibility scan for ${route}`).toEqual([])
  }
})
