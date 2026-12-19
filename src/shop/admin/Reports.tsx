// Kapra Corner admin — Reports: sales overview, status breakdown, low stock, recent orders.
import { useEffect, useState } from 'react'
import { PageTitle, StatCard } from './admin-ui'
import { shopData } from '../../lib/shopData'
import type { Order, Product } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'

export default function Reports() {
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      shopData.list<Order>('orders', { limit: 1000 }),
      shopData.list<Product>('products', { limit: 1000 }),
    ]).then(([o, p]) => { if (!cancelled) { setOrders(o.data); setProducts(p.data) } }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)
  const byStatus = (s: string) => orders.filter(o => o.status === s).length
  const onSale = products.filter(p => p.salePrice != null && p.salePrice < p.originalPrice).length
  const lowStock = products.filter(p => p.status === 'active' && p.stock > 0 && p.stock <= 10).length

  return (
    <div>
      <PageTitle title="Reports" desc="Sales and inventory overview." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue (excl. cancelled)" value={formatMoney(revenue)} />
        <StatCard label="Total orders" value={orders.length} />
        <StatCard label="On sale" value={onSale} />
        <StatCard label="Low stock" value={lowStock} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D8D2C4] bg-white p-5">
          <h2 className="font-semibold">Orders by status</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map(s => (
              <li key={s} className="flex items-center justify-between"><span className="capitalize">{s}</span><span className="font-medium">{byStatus(s)}</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#D8D2C4] bg-white p-5">
          <h2 className="font-semibold">Low-stock products</h2>
          {products.filter(p => p.status === 'active' && p.stock > 0 && p.stock <= 10).length === 0 ? <p className="mt-2 text-sm text-slate-500">All well stocked.</p> : (
            <ul className="mt-3 divide-y divide-[#D8D2C4] text-sm">
              {products.filter(p => p.status === 'active' && p.stock > 0 && p.stock <= 10).map(p => (
                <li key={p.id} className="flex justify-between py-2"><span>{p.name}</span><span className={p.stock === 0 ? 'text-sale font-medium' : 'text-amber-700 font-medium'}>{p.stock} left</span></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-[#D8D2C4] bg-white p-5">
        <h2 className="font-semibold">Recent orders</h2>
        {orders.length === 0 ? <p className="mt-2 text-sm text-slate-500">No orders yet.</p> : (
          <ul className="mt-3 divide-y divide-[#D8D2C4] text-sm">
            {[...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10).map(o => (
              <li key={o.id} className="flex items-center justify-between py-2"><span>{o.orderNumber} · {o.customerName}</span><span className="font-medium">{formatMoney(o.total)} · {o.status}</span></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
