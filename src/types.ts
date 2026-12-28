export type Language = 'fa' | 'en'

export type ProductCategory =
  | 'smartphones' | 'laptops' | 'tablets' | 'audio' | 'wearables'
  | 'cameras' | 'accessories' | 'gaming' | 'smart-home' | 'charging'

export interface Product {
  id: string
  name: string
  nameEn: string
  brand: string
  brandEn: string
  category: ProductCategory
  image: string
  price: number
  previousPrice?: number
  rating: number
  reviews: number
  colors: string[]
  available: boolean
  fresh?: boolean
  bestseller?: boolean
  description: string
  descriptionEn: string
  specs: [string, string][]
}

export interface CartLine {
  productId: string
  quantity: number
  color: string
}

export interface DemoOrder {
  id: string
  date: string
  status: 'processing' | 'shipped' | 'delivered'
  total: number
  lines: CartLine[]
}

export interface CategoryInfo {
  id: ProductCategory
  fa: string
  en: string
  descriptionFa: string
  descriptionEn: string
  image: string
}
