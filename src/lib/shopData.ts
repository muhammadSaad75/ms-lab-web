// Kapra Corner — data access layer.
// Reads from the bundled seed at prerender/build time, from the dev API during
// development (writes to public/shop/db/*.json), and from static JSON files in
// production. Writes in production are intentionally unsupported on static
// hosting — data changes are committed to the repo and redeployed.

import type { Category, Customer, DbCollection, HomepageContent, ListOptions, MarqueeMessage, Order, Paginated, Product, ProductView, Promotion, Settings } from '../data/shop/types'
import { computeDiscount, computeSavings, formatMoney, productView, slugify, nowISO } from '../data/shop/types'
import { shopSeed } from '../data/shop/data'

const API_BASE = '/api/shop'
const DB_BASE = '/shop/db'

const collections = ['products', 'categories', 'orders', 'customers', 'marquee', 'settings', 'homepage', 'promotions'] as const

const isBrowser = typeof window !== 'undefined'
const isDev = isBrowser && import.meta.env.DEV === true
const isSSR = !isBrowser && typeof import.meta.env.SSR !== 'undefined' ? import.meta.env.SSR === true : false

export class AdminWriteError extends Error {
  constructor(public readonly collection: DbCollection) {
    super(`Admin writes to "${collection}" are not supported on static hosting. Commit changes to public/shop/db/ and redeploy, or run a backend at /api/shop/.`)
    this.name = 'AdminWriteError'
  }
}

async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(url, {
    cache: 'no-store',
    headers: { 'content-type': 'application/json', ...(init?.headers || {}) },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Shop API ${res.status}: ${text || res.statusText}`)
  }
  return res.json()
}

function seedOf(collection: DbCollection): unknown[] {
  const value = (shopSeed as Record<string, unknown>)[collection]
  return Array.isArray(value) ? value : [value]
}

function applyFilters<T>(items: T[], opts: ListOptions): T[] {
  return items.filter((item) => {
    const record = item as Record<string, unknown>
    if (opts.search) {
      const q = opts.search.toLowerCase()
      const haystack = Object.values(record)
        .filter((v) => v != null && typeof v !== 'object')
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }
    if (opts.category && record.category !== opts.category) return false
    if (opts.subcategory && record.subcategory !== opts.subcategory) return false
    if (opts.status && record.status !== opts.status) return false
    if (opts.featured === true && record.featured !== true) return false
    if (opts.newArrival === true && record.newArrival !== true) return false
      if (opts.onSale === true) {
        const p = record as unknown as Product
      if (!(p.salePrice != null && p.salePrice < p.originalPrice)) return false
    }
    return true
  })
}

function paginate<T>(items: T[], opts: ListOptions): Paginated<T> {
  const page = Math.max(opts.page ?? 1, 1)
  const limit = Math.max(opts.limit ?? 50, 1)
  const sorted = [...items].sort((a, b) => {
    if (opts.sort) {
      const dir = opts.sort.startsWith('-') ? -1 : 1
      const key = opts.sort.replace(/^-/, '')
      const av = (a as Record<string, unknown>)[key] as string | number
      const bv = (b as Record<string, unknown>)[key] as string | number
      if (av < bv) return -1 * dir
      if (av > bv) return 1 * dir
      return 0
    }
    return 0
  })
  const total = sorted.length
  const totalPages = Math.ceil(total / limit)
  return { data: sorted.slice((page - 1) * limit, page * limit), total, page, limit, totalPages }
}

export const shopData = {
  async list<T extends object>(collection: DbCollection, opts: ListOptions = {}): Promise<Paginated<T>> {
    if (isSSR) {
      return paginate(seedOf(collection) as T[], opts)
    }
    const query = new URLSearchParams(opts as Record<string, string>).toString()
    if (isDev) {
      const res = (await fetchJson(`${API_BASE}/${collection}?${query}`)) as { data?: T[]; total?: number; page?: number; limit?: number; totalPages?: number } | T[]
      if (Array.isArray(res)) return paginate(res, opts)
      return {
        data: res.data ?? [],
        total: res.total ?? res.data?.length ?? 0,
        page: res.page ?? 1,
        limit: res.limit ?? opts.limit ?? 50,
        totalPages: res.totalPages ?? 1,
      }
    }
    try {
      const res = (await fetchJson(`${API_BASE}/${collection}?${query}`)) as { data?: T[] } | T[]
      const items = (Array.isArray(res) ? res : res.data ?? []) as T[]
      return paginate(applyFilters(items, opts), opts)
    } catch {
      const staticData = (await fetchJson(`${DB_BASE}/${collection}.json`)) as T[]
      return paginate(applyFilters(staticData, opts), opts)
    }
  },

  async get<T extends object>(collection: DbCollection, id: string): Promise<T | null> {
    const page = await this.list<T>(collection, { limit: 1000 })
    return page.data.find((i) => (i as { id?: string }).id === id) ?? null
  },

  async create<T extends object>(collection: DbCollection, input: T): Promise<T> {
    if (isSSR) throw new Error('Cannot create during prerender')
    if (isDev) {
      const created = await fetchJson(`${API_BASE}/${collection}`, {
        method: 'POST',
        body: JSON.stringify(input),
      })
      return created as T
    }
    try {
      return (await fetchJson(`${API_BASE}/${collection}`, {
        method: 'POST',
        body: JSON.stringify(input),
      })) as T
    } catch (err) {
      if (err instanceof TypeError || (err instanceof Error && err.message.startsWith('Shop API 404'))) throw new AdminWriteError(collection)
      throw err
    }
  },

  async update<T extends object>(collection: DbCollection, id: string, patch: Partial<T>): Promise<T | null> {
    if (isSSR) throw new Error('Cannot update during prerender')
    if (isDev) {
      const updated = await fetchJson(`${API_BASE}/${collection}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      })
      return (updated as T | null) ?? null
    }
    try {
      return (await fetchJson(`${API_BASE}/${collection}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      })) as T | null
    } catch (err) {
      if (err instanceof TypeError || (err instanceof Error && err.message.startsWith('Shop API 404'))) throw new AdminWriteError(collection)
      throw err
    }
  },

  async remove(collection: DbCollection, id: string): Promise<boolean> {
    if (isSSR) throw new Error('Cannot delete during prerender')
    if (isDev) {
      const ok = await fetchJson(`${API_BASE}/${collection}/${id}`, { method: 'DELETE' })
      return Boolean(ok)
    }
    try {
      await fetchJson(`${API_BASE}/${collection}/${id}`, { method: 'DELETE' })
      return true
    } catch (err) {
      if (err instanceof TypeError || (err instanceof Error && err.message.startsWith('Shop API 404'))) throw new AdminWriteError(collection)
      throw err
    }
  },

  async stats(): Promise<{ products: number; orders: number; customers: number; lowStock: number; pendingOrders: number }> {
    const [products, orders, customers, settingsPage] = await Promise.all([
      this.list<Product>('products'),
      this.list<Order>('orders'),
      this.list<Customer>('customers'),
      this.list<Settings>('settings'),
    ])
    const setting = settingsPage.data[0]
    const lowStockThreshold = setting?.lowStockThreshold ?? 10
    return {
      products: products.total,
      orders: orders.total,
      customers: customers.total,
      lowStock: products.data.filter((p) => p.status === 'active' && p.stock > 0 && p.stock <= lowStockThreshold).length,
      pendingOrders: orders.data.filter((o) => o.status === 'pending').length,
    }
  },
}

// Product views with computed pricing
export async function listProducts(opts: ListOptions = {}): Promise<Paginated<ProductView>> {
  const page = await shopData.list<Product>('products', opts)
  return { ...page, data: page.data.map(productView) }
}

export async function getProduct(slug: string): Promise<ProductView | null> {
  if (isSSR) {
    const p = (shopSeed.products as Product[]).find((x) => x.slug === slug)
    return p ? productView(p) : null
  }
  const all = await shopData.list<Product>('products', { limit: 1000 })
  const p = all.data.find((x) => x.slug === slug)
  return p ? productView(p) : null
}

export async function createProduct(input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { discountPercent?: number; savings?: number }): Promise<ProductView> {
  const now = new Date().toISOString()
  const product: Product = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
    sku: input.sku,
    name: input.name,
    slug: input.slug || slugify(input.name),
    description: input.description,
    shortDescription: input.shortDescription,
    images: input.images,
    mainImage: input.mainImage,
    category: input.category,
    subcategory: input.subcategory ?? null,
    brand: input.brand ?? 'Kapra Corner',
    originalPrice: input.originalPrice,
    salePrice: input.salePrice ?? null,
    sizes: input.sizes,
    colours: input.colours,
    stock: input.stock,
    status: input.status,
    featured: !!input.featured,
    newArrival: !!input.newArrival,
    seoTitle: input.seoTitle ?? null,
    seoDescription: input.seoDescription ?? null,
    imageAlt: input.imageAlt ?? null,
    createdAt: now,
    updatedAt: now,
  }
  const created = await shopData.create<Product>('products', product)
  return productView(created)
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<ProductView | null> {
  const updated = await shopData.update<Product>('products', id, { ...patch, updatedAt: new Date().toISOString() })
  return updated ? productView(updated) : null
}

export { formatMoney, computeDiscount, computeSavings, productView, slugify, nowISO }
