import { products } from './data/catalog'
import type { CartLine } from './types'

export const DEMO_COUPON = 'NOXERA10'
export const FREE_SHIPPING_FROM = 30_000_000
export const STANDARD_SHIPPING_FEE = 250_000

export interface OrderSummary {
  subtotal: number
  discount: number
  shipping: number
  total: number
}

export function summarizeCart(lines: CartLine[], coupon: string | null): OrderSummary {
  const subtotal = lines.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId)
    return sum + (product ? product.price * line.quantity : 0)
  }, 0)
  const discount = coupon?.toUpperCase() === DEMO_COUPON ? Math.round(subtotal * 0.1) : 0
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : STANDARD_SHIPPING_FEE
  return { subtotal, discount, shipping, total: subtotal - discount + shipping }
}
