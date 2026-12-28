import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { categories, products } from './data/catalog'
import { DEMO_COUPON, summarizeCart } from './commerce'
import { formatPrice } from './i18n'

describe('Noxera product catalog', () => {
  it('contains at least 30 distinct products across every requested category', () => {
    expect(products.length).toBeGreaterThanOrEqual(30)
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length)
    expect(new Set(products.map((product) => product.category)).size).toBe(categories.length)
  })

  it('has valid prices and a local visual asset for every product', () => {
    for (const product of products) {
      expect(product.price).toBeGreaterThan(0)
      expect(product.rating).toBeGreaterThanOrEqual(1)
      expect(product.rating).toBeLessThanOrEqual(5)
      expect(existsSync(resolve(process.cwd(), 'public', product.image.replace(/^\//, '')))).toBe(true)
    }
  })
})

describe('localized toman prices', () => {
  it('uses Persian digits and toman in the Persian storefront', () => {
    const value = formatPrice(2399, 'fa')
    expect(value).toContain('تومان')
    expect(value).toMatch(/[۰-۹]/)
  })

  it('keeps English number grouping and names the unit', () => {
    expect(formatPrice(1234567, 'en')).toBe('1,234,567 toman')
  })
})

describe('simulated cart totals', () => {
  it('adds standard delivery below the free-delivery threshold', () => {
    const summary = summarizeCart([{ productId: 'mx-master-3s', quantity: 1, color: 'graphite' }], null)
    expect(summary).toEqual({ subtotal: 6990000, discount: 0, shipping: 250000, total: 7240000 })
  })

  it('applies the demo discount and free delivery above the threshold', () => {
    const summary = summarizeCart([{ productId: 'iphone-16-pro', quantity: 1, color: 'titanium' }], DEMO_COUPON)
    expect(summary).toEqual({ subtotal: 124900000, discount: 12490000, shipping: 0, total: 112410000 })
  })

  it('ignores unknown products and invalid coupon codes', () => {
    const summary = summarizeCart([{ productId: 'missing', quantity: 2, color: '' }], 'NOPE')
    expect(summary).toEqual({ subtotal: 0, discount: 0, shipping: 0, total: 0 })
  })
})
