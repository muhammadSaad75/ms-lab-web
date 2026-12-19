// Kapra Corner — shop domain types.
// Single source of truth for the clothing store data model (file-backed database).

export type Money = number // PKR, whole rupees

export type ProductStatus = 'active' | 'draft' | 'out-of-stock' | 'discontinued'
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
export type PaymentMethod = 'cod' | 'whatsapp'
export type Toggle = 'active' | 'inactive'

export interface Product {
  id: string
  sku: string
  name: string
  slug: string
  description: string
  shortDescription: string
  images: string[]
  mainImage: string
  category: string
  subcategory: string | null
  brand: string
  originalPrice: Money
  salePrice: Money | null
  sizes: string[]
  colours: string[]
  stock: number
  status: ProductStatus
  featured: boolean
  newArrival: boolean
  seoTitle: string | null
  seoDescription: string | null
  imageAlt: string | null
  createdAt: string
  updatedAt: string
}

export interface ProductView extends Product {
  discountPercent: number
  savings: Money
  saleActive: boolean
}

export interface CreateProductInput {
  sku: string
  name: string
  slug: string
  description: string
  shortDescription: string
  images: string[]
  mainImage: string
  category: string
  subcategory: string | null
  brand: string
  originalPrice: Money
  salePrice: Money | null
  sizes: string[]
  colours: string[]
  stock: number
  status: ProductStatus
  featured: boolean
  newArrival: boolean
  seoTitle: string | null
  seoDescription: string | null
  imageAlt: string | null
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  parent: string | null
  image: string | null
  seoTitle: string | null
  seoDescription: string | null
  status: Toggle
  sortOrder: number
}

export interface MarqueeMessage {
  id: string
  text: string
  enabled: boolean
  background: string // hex
  color: string // hex text colour
  order: number
}

export interface OrderItem {
  productId: string
  sku: string
  name: string
  size: string | null
  colour: string | null
  quantity: number
  price: Money
  image: string | null
}

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  phone: string
  whatsapp: string | null
  city: string
  address: string
  items: OrderItem[]
  subtotal: Money
  discount: Money
  deliveryCharge: Money
  total: Money
  status: OrderStatus
  paymentMethod: PaymentMethod
  createdAt: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  whatsapp: string | null
  city: string
  orders: number
  totalSpent: Money
  lastOrder: string | null
}

export interface Settings {
  id: string
  siteName: string
  tagline: string
  currency: string
  deliveryCharge: Money
  freeDeliveryThreshold: Money
  whatsappNumber: string
  email: string
  phone: string
  address: string
  lowStockThreshold: number
}

export interface HomepageContent {
  id: string
  announcementEnabled: boolean
  heroTitle: string
  heroSubtitle: string
  heroButtonText: string
  heroButtonLink: string
  sections: {
    featured: boolean
    newArrivals: boolean
    bestSellers: boolean
    discounts: boolean
    reviews: boolean
    newsletter: boolean
  }
}

export interface Promotion {
  id: string
  title: string
  code: string | null
  type: 'percent' | 'fixed'
  value: Money
  startsAt: string | null
  endsAt: string | null
  status: 'active' | 'expired' | 'draft'
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  category: string
}

export interface PolicyDoc {
  id: string
  key: string // shipping | returns | privacy | terms
  title: string
  updatedAt: string
  body: string // HTML content
}

export interface ReviewItem {
  id: string
  name: string
  productId: string | null
  rating: number
  text: string
  createdAt: string
}

export interface Subscriber {
  id: string
  email: string
  createdAt: string
}

export interface DbStats {
  products: number
  orders: number
  customers: number
  lowStock: number
  pendingOrders: number
}

export type DbCollection = 'products' | 'categories' | 'orders' | 'customers' | 'marquee' | 'settings' | 'homepage' | 'promotions' | 'seo' | 'faqs' | 'policies' | 'reviews' | 'subscribers'

export interface ListOptions {
  search?: string
  category?: string
  subcategory?: string
  status?: string
  featured?: boolean
  newArrival?: boolean
  onSale?: boolean
  page?: number
  limit?: number
  sort?: string
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// Computed pricing helpers
export function computeDiscount(originalPrice: Money, salePrice: Money | null): number {
  if (!salePrice || salePrice >= originalPrice || originalPrice <= 0) return 0
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100)
}

export function computeSavings(originalPrice: Money, salePrice: Money | null): Money {
  if (!salePrice || salePrice >= originalPrice || originalPrice <= 0) return 0
  return originalPrice - salePrice
}

export function productView(p: Product): ProductView {
  const discountPercent = computeDiscount(p.originalPrice, p.salePrice)
  const savings = computeSavings(p.originalPrice, p.salePrice)
  return { ...p, discountPercent, savings, saleActive: !!p.salePrice && p.salePrice < p.originalPrice }
}

export function formatMoney(amount: Money): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function nowISO(): string {
  return new Date().toISOString()
}

export function uniqueId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)
}
