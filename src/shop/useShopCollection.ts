// SSR-safe shop data hook: initial render uses the bundled seed (so prerendered
// HTML and hydration match), then refreshes from the live shop data source on mount.
import { useEffect, useState } from 'react'
import { shopData } from '../lib/shopData'
import { productView, type DbCollection, type Product, type ProductView } from '../data/shop/types'
import { shopSeed } from '../data/shop/data'

export function useShopCollection<T extends object>(collection: string, opts?: { limit?: number; sort?: string }) {
  const seedRaw = (shopSeed as Record<string, unknown>)[collection]
  const seedData = (Array.isArray(seedRaw) ? seedRaw : [seedRaw]) as T[]
  const [data, setData] = useState<T[]>(seedData)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    shopData.list<T>(collection as DbCollection, opts).then(r => { if (!cancelled) setData(r.data) }).catch(() => {}).finally(() => setLoading(false))
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection])

  return { data, loading }
}

// Safely convert a Product to ProductView, returning null if the data is malformed
function safeProductView(p: Product): ProductView | null {
  try {
    return productView(p)
  } catch {
    return null
  }
}

export function useShopProduct(slug: string | undefined): { product: ProductView | null; loading: boolean; error: Error | null } {
  const seedProduct = slug ? (shopSeed.products as Product[]).find(p => p.slug === slug) : undefined
  const [product, setProduct] = useState<ProductView | null>(seedProduct ? safeProductView(seedProduct) : null)
  const [loading, setLoading] = useState(!!slug && !seedProduct)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    if (!slug) { setProduct(null); setLoading(false); setError(null); return }

    // Reset to seed for the new slug (handles client-side navigation between products)
    const newSeed = (shopSeed.products as Product[]).find(p => p.slug === slug)
    setProduct(newSeed ? safeProductView(newSeed) : null)
    setLoading(!!slug && !newSeed)
    setError(null)

    shopData.list<Product>('products', { limit: 1000 })
      .then(r => {
        if (!cancelled) {
          const p = r.data.find(x => x.slug === slug)
          setProduct(p ? safeProductView(p) : null)
          setLoading(false)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error(String(err)))
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [slug])

  return { product, loading, error }
}
