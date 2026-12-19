// Kapra Corner admin — SEO Manager: editable SEO fields per product and category.
import { useEffect, useState } from 'react'
import { PageTitle, Empty, inputCls, labelCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Product, Category } from '../../data/shop/types'

export default function Seo() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      shopData.list<Product>('products', { limit: 1000 }),
      shopData.list<Category>('categories', { limit: 1000 }),
    ]).then(([p, c]) => { if (!cancelled) { setProducts(p.data); setCategories(c.data) } }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  async function edit<T extends { id: string; seoTitle: string | null; seoDescription: string | null }>(collection: 'products' | 'categories', item: T) {
    const seoTitle = (prompt('SEO title', item.seoTitle ?? '') ?? '').trim() || null
    const seoDescription = (prompt('SEO description', item.seoDescription ?? '') ?? '').trim() || null
    try {
      await shopData.update(collection, item.id, { seoTitle, seoDescription })
      if (collection === 'products') setProducts(prev => prev.map(p => p.id === item.id ? { ...p, seoTitle, seoDescription } : p))
      else setCategories(prev => prev.map(c => c.id === item.id ? { ...c, seoTitle, seoDescription } : c))
    } catch (err) { alert(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  return (
    <div>
      <PageTitle title="SEO Manager" desc="Edit SEO title and description for every product and category. Feeds also include schema (JSON-LD), canonical URLs and the sitemap." />
      <div className="mb-6 rounded-2xl border border-[#D8D2C4] bg-white p-5 text-sm text-slate-600">
        <p className="font-medium text-charcoal">Structured data &amp; feeds</p>
        <p className="mt-1">Product pages emit Product/Offer/Organization/BreadcrumbList JSON-LD with accurate PKR prices and availability. The sitemap and robots.txt are generated at build time from the registered routes. Keep SEO titles under ~60 characters and descriptions ~150–160 characters.</p>
      </div>

      <h2 className="mb-3 text-lg font-semibold">Products</h2>
      <div className="mb-6 overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Product</th><th className="p-3">Current SEO title</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {products.length === 0 ? <tr><td colSpan={3} className="p-6"><Empty text="No products." /></td></tr> : products.map(p => (
              <tr key={p.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3 max-w-md text-slate-500">{p.seoTitle || '—'}</td>
                <td className="p-3"><button type="button" onClick={() => edit('products', p)} className="rounded-lg border border-[#D8D2C4] px-3 py-1.5 text-xs hover:bg-forest/10">Edit SEO</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mb-3 text-lg font-semibold">Categories</h2>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Category</th><th className="p-3">Current SEO title</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {categories.length === 0 ? <tr><td colSpan={3} className="p-6"><Empty text="No categories." /></td></tr> : categories.map(c => (
              <tr key={c.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3 max-w-md text-slate-500">{c.seoTitle || '—'}</td>
                <td className="p-3"><button type="button" onClick={() => edit('categories', c)} className="rounded-lg border border-[#D8D2C4] px-3 py-1.5 text-xs hover:bg-forest/10">Edit SEO</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
