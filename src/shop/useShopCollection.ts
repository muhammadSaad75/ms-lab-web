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

export function useShopProduct(slug: string | undefined): { product: ProductView | null; loading: boolean } {
  const seedProduct = slug ? (shopSeed.products as Product[]).find(p => p.slug === slug) : undefined
  const [product, setProduct] = useState<ProductView | null>(seedProduct ? productView(seedProduct) : null)
  const [loading, setLoading] = useState(!!slug && !seedProduct)

  useEffect(() => {
    let cancelled = false
    if (!slug) { setProduct(null); setLoading(false); return }

    // Reset to seed for the new slug (handles client-side navigation between products)
    const newSeed = (shopSeed.products as Product[]).find(p => p.slug === slug)
    setProduct(newSeed ? productView(newSeed) : null)
    setLoading(!!slug && !newSeed)

    shopData.list<Product>('products', { limit: 1000 })
      .then(r => {
        if (!cancelled) {
          const p = r.data.find(x => x.slug === slug)
          setProduct(p ? productView(p) : null)
          setLoading(false)
        }
      })
      .catch(() => setLoading(false))

    return () => { cancelled = true }
  }, [slug])

  return { product, loading }
}
