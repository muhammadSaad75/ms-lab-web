// Kapra Corner admin — Products list: search/filter/pagination, add/edit/delete.
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageTitle, StatCard, Empty, inputCls, labelCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Product } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'
import { Plus, Pencil, Trash2, Upload, Download, Search } from 'lucide-react'

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    shopData.list<Product>('products', { limit: 1000 }).then(r => { if (!cancelled) setProducts(r.data) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  const filtered = useMemo(() => products.filter(p => {
    if (status !== 'all' && p.status !== status) return false
    if (search) {
      const q = search.toLowerCase()
      if (!(p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.slug.includes(q))) return false
    }
    return true
  }), [products, search, status])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const items = filtered.slice((page - 1) * perPage, page * perPage)

  async function remove(id: string) {
    if (!confirm('Delete this product permanently?')) return
    try {
      await shopData.remove('products', id)
      setProducts(prev => prev.filter(p => p.id !== id))
      setMessage('Product deleted.')
    } catch (e) {
      setMessage(e instanceof AdminWriteError ? e.message : 'Delete failed.')
    }
  }

  return (
    <div>
      <PageTitle title="Products" desc="Manage your catalogue. Edits persist to the shop database." actions={
        <>
          <Link to="/shop/admin/import-export" className="inline-flex items-center gap-2 rounded-full border border-[#D8D2C4] bg-white px-4 py-2 text-sm"><Upload className="h-4 w-4" /> Import</Link>
          <Link to="/shop/admin/import-export" className="inline-flex items-center gap-2 rounded-full border border-[#D8D2C4] bg-white px-4 py-2 text-sm"><Download className="h-4 w-4" /> Export</Link>
          <Link to="/shop/admin/products/new" className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm text-cream"><Plus className="h-4 w-4" /> New product</Link>
        </>
      } />
      {message && <p role="status" className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">{message}</p>}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative flex-1 min-w-[200px]">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search name, SKU or slug…" className={`${inputCls} pl-9`} />
        </label>
        <label className="sr-only" htmlFor="p-status">Status</label>
        <select id="p-status" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }} className={`${inputCls} w-auto`}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="out-of-stock">Out of stock</option>
          <option value="discontinued">Discontinued</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Product</th><th className="p-3">SKU</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {items.length === 0 ? <tr><td colSpan={7} className="p-6"><Empty text="No products match your filters." /></td></tr> : items.map(p => (
              <tr key={p.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3 font-medium">{p.name}<div className="text-xs text-slate-400">{p.slug}</div></td>
                <td className="p-3 text-slate-500">{p.sku}</td>
                <td className="p-3 text-slate-500">{p.category}</td>
                <td className="p-3">{formatMoney(p.salePrice ?? p.originalPrice)}{p.salePrice && p.salePrice < p.originalPrice && <span className="ml-1 text-xs text-sale">({Math.round(((p.originalPrice - p.salePrice) / p.originalPrice) * 100)}% off)</span>}</td>
                <td className={`p-3 ${p.stock <= 10 ? 'text-sale font-medium' : ''}`}>{p.stock}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.status === 'active' ? 'bg-forest/10 text-forest' : p.status === 'draft' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{p.status}</span></td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <Link to={`/shop/admin/products/${p.id}`} aria-label={`Edit ${p.name}`} className="rounded-lg border border-[#D8D2C4] p-2 hover:bg-forest/10"><Pencil className="h-4 w-4" /></Link>
                    <button type="button" aria-label={`Delete ${p.name}`} onClick={() => remove(p.id)} className="rounded-lg border border-[#D8D2C4] p-2 text-sale hover:bg-sale/10"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{filtered.length} product{filtered.length === 1 ? '' : 's'}</p>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded-lg border border-[#D8D2C4] bg-white px-3 py-2 text-sm disabled:opacity-40">Previous</button>
          <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
          <button type="button" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="rounded-lg border border-[#D8D2C4] bg-white px-3 py-2 text-sm disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  )
}
