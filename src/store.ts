import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CartLine, DemoOrder, Language } from './types'

interface StoreState {
  language: Language
  cart: CartLine[]
  wishlist: string[]
  compare: string[]
  recent: string[]
  coupon: string | null
  orders: DemoOrder[]
  setLanguage: (language: Language) => void
  addToCart: (productId: string, color?: string) => void
  removeFromCart: (productId: string, color: string) => void
  setQuantity: (productId: string, color: string, quantity: number) => void
  clearCart: () => void
  toggleWishlist: (productId: string) => void
  toggleCompare: (productId: string) => void
  addRecent: (productId: string) => void
  setCoupon: (coupon: string | null) => void
  placeOrder: (total: number) => DemoOrder
}

export const useStore = create<StoreState>()(persist((set, get) => ({
  language: 'fa',
  cart: [],
  wishlist: [],
  compare: [],
  recent: [],
  coupon: null,
  orders: [
    { id: 'NX-583104', date: '2026-11-18', status: 'delivered', total: 28900000, lines: [{ productId: 'sony-wh1000xm6', quantity: 1, color: 'گرافیتی' }] },
    { id: 'NX-579220', date: '2026-10-04', status: 'shipped', total: 6990000, lines: [{ productId: 'mx-master-3s', quantity: 1, color: 'گرافیتی' }] },
  ],
  setLanguage: (language) => set({ language }),
  addToCart: (productId, requestedColor) => set((state) => {
    const color = requestedColor ?? (state.language === 'fa' ? 'تیتانیوم' : 'Titanium')
    const found = state.cart.find((line) => line.productId === productId && line.color === color)
    return { cart: found ? state.cart.map((line) => line === found ? { ...line, quantity: line.quantity + 1 } : line) : [...state.cart, { productId, quantity: 1, color }] }
  }),
  removeFromCart: (productId, color) => set((state) => ({ cart: state.cart.filter((line) => line.productId !== productId || line.color !== color) })),
  setQuantity: (productId, color, quantity) => set((state) => ({ cart: quantity <= 0 ? state.cart.filter((line) => line.productId !== productId || line.color !== color) : state.cart.map((line) => line.productId === productId && line.color === color ? { ...line, quantity } : line) })),
  clearCart: () => set({ cart: [], coupon: null }),
  toggleWishlist: (productId) => set((state) => ({ wishlist: state.wishlist.includes(productId) ? state.wishlist.filter((id) => id !== productId) : [...state.wishlist, productId] })),
  toggleCompare: (productId) => set((state) => ({ compare: state.compare.includes(productId) ? state.compare.filter((id) => id !== productId) : state.compare.length >= 4 ? state.compare : [...state.compare, productId] })),
  addRecent: (productId) => set((state) => ({ recent: [productId, ...state.recent.filter((id) => id !== productId)].slice(0, 8) })),
  setCoupon: (coupon) => set({ coupon }),
  placeOrder: (total) => {
    const order: DemoOrder = { id: `NX-${Math.floor(100000 + Math.random() * 900000)}`, date: new Date().toISOString().slice(0, 10), status: 'processing', total, lines: get().cart }
    set((state) => ({ orders: [order, ...state.orders], cart: [], coupon: null }))
    return order
  },
}), {
  name: 'noxera-store-v1',
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ language: state.language, cart: state.cart, wishlist: state.wishlist, compare: state.compare, recent: state.recent, coupon: state.coupon, orders: state.orders }),
}))
