// Kapra Corner admin — Inventory: stock levels, low-stock warnings, stock updates.
import { useEffect, useState } from 'react'
import { PageTitle, StatCard, Empty, inputCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Product } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [threshold, setThreshold] = useState(10)

  useEffect(() => {
    let cancelled = false
    shopData.list<Product>('products', { limit: 1000 }).then(r => {
      if (cancelled) return
      setProducts(r.data)
      const s = r.data[0] // settings fetched separately; default threshold
      void s
    }).catch(() => {})
    shopData.list<{ lowStockThreshold: number }>('settings').then(r => { if (!cancelled && r.data[0]) setThreshold(r.data[0].lowStockThreshold) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  const low = products.filter(p => p.status === 'active' && p.stock > 0 && p.stock <= threshold)
  const out = products.filter(p => p.stock === 0)

  async function updateStock(p: Product, stock: number) {
    try {
      await shopData.update<Product>('products', p.id, { stock, updatedAt: new Date().toISOString() })
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, stock } : x))
    } catch (e) {
      alert(e instanceof AdminWriteError ? e.message : 'Update failed')
    }
  }

  return (
    <div>
      <PageTitle title="Inventory" desc="Available stock, low-stock warnings and stock updates." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Products" value={products.length} />
        <StatCard label="Low stock" value={low.length} hint={`At or below ${threshold} units`} />
        <StatCard label="Out of stock" value={out.length} />
      </div>
      <div className="mb-4 flex items-center gap-3">
        <label htmlFor="inv-threshold" className="text-sm font-medium">Low-stock threshold</label>
        <input id="inv-threshold" type="number" min={1} value={threshold} onChange={e => setThreshold(Number(e.target.value))} className={`${inputCls} w-24`} />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Product</th><th className="p-3">SKU</th><th className="p-3">Sizes</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3">Set stock</th></tr></thead>
          <tbody>
            {products.length === 0 ? <tr><td colSpan={6} className="p-6"><Empty text="No products yet." /></td></tr> : products.map(p => (
              <tr key={p.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3 text-slate-500">{p.sku}</td>
                <td className="p-3 text-slate-500">{p.sizes.join(', ') || '—'}</td>
                <td className={`p-3 ${p.stock === 0 ? 'text-sale font-semibold' : p.stock <= threshold ? 'text-amber-700 font-medium' : ''}`}>{p.stock}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.status === 'active' ? 'bg-forest/10 text-forest' : 'bg-slate-100 text-slate-600'}`}>{p.status}</span></td>
                <td className="p-3"><form onSubmit={e => { e.preventDefault(); const n = Number((e.target as HTMLFormElement).stock.value); if (Number.isFinite(n) && n >= 0) updateStock(p, n) }} className="flex items-center gap-2"><input name="stock" type="number" min={0} defaultValue={p.stock} className={`${inputCls} w-24`} /><button className="rounded-lg bg-forest px-3 py-2 text-xs font-medium text-cream">Update</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
