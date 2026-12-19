// Kapra Corner — Admin Overview: key metrics and quick actions.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatCard, PageTitle } from './admin-ui'
import { shopData } from '../../lib/shopData'
import type { Order } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'

export default function Overview() {
  const [stats, setStats] = useState<{ products: number; orders: number; customers: number; lowStock: number; pendingOrders: number } | null>(null)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])

  useEffect(() => {
    let cancelled = false
    shopData.stats().then(s => { if (!cancelled) setStats(s) }).catch(() => {})
    shopData.list<Order>('orders', { limit: 5, sort: '-createdAt' }).then(r => { if (!cancelled) setRecentOrders(r.data) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  return (
    <div>
      <PageTitle title="Overview" desc="Store performance at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Products" value={stats?.products ?? '—'} hint="Catalogue size" />
        <StatCard label="Orders" value={stats?.orders ?? '—'} hint="All time" />
        <StatCard label="Customers" value={stats?.customers ?? '—'} hint="Unique buyers" />
        <StatCard label="Low stock" value={stats?.lowStock ?? '—'} hint="Needs restocking" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D8D2C4] bg-white p-5">
          <h2 className="font-semibold">Pending orders</h2>
          <p className="mt-1 text-sm text-slate-500">{stats?.pendingOrders ?? 0} order(s) awaiting confirmation.</p>
          <Link to="/shop/admin/orders" className="mt-3 inline-flex text-sm font-medium text-forest hover:text-sale">Manage orders →</Link>
        </div>
        <div className="rounded-2xl border border-[#D8D2C4] bg-white p-5">
          <h2 className="font-semibold">Recent orders</h2>
          {recentOrders.length === 0 ? <p className="mt-2 text-sm text-slate-500">No orders yet.</p> : (
            <ul className="mt-3 divide-y divide-[#D8D2C4]">
              {recentOrders.map(o => (
                <li key={o.orderNumber} className="flex items-center justify-between py-2 text-sm">
                  <span>{o.orderNumber} · {o.customerName}</span>
                  <span className="font-medium">{formatMoney(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/shop/admin/products" className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream">Manage products</Link>
        <Link to="/shop/admin/orders" className="rounded-full border border-[#D8D2C4] bg-white px-5 py-2.5 text-sm font-medium">Manage orders</Link>
        <Link to="/shop/admin/import-export" className="rounded-full border border-[#D8D2C4] bg-white px-5 py-2.5 text-sm font-medium">Import / Export</Link>
      </div>
    </div>
  )
}
