// Kapra Corner admin — Orders: list, filters, status updates, details.
import { useEffect, useMemo, useState } from 'react'
import { PageTitle, Empty, inputCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Order, OrderStatus } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'

const statuses: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filter, setFilter] = useState<'all' | OrderStatus>('all')
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    shopData.list<Order>('orders', { limit: 1000, sort: '-createdAt' }).then(r => { if (!cancelled) setOrders(r.data) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  const filtered = orders.filter(o => filter === 'all' || o.status === filter)

  async function setStatus(id: string, status: OrderStatus) {
    try {
      await shopData.update<Order>('orders', id, { status })
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
    } catch (e) { alert(e instanceof AdminWriteError ? e.message : 'Update failed') }
  }

  return (
    <div>
      <PageTitle title="Orders" desc="View and manage customer orders." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="o-filter">Filter by status</label>
        <select id="o-filter" value={filter} onChange={e => setFilter(e.target.value as 'all' | OrderStatus)} className={`${inputCls} w-auto`}>
          <option value="all">All statuses</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">City</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={7} className="p-6"><Empty text="No orders match this filter." /></td></tr> : filtered.map(o => (
              <>
                <tr key={o.id} className="border-b border-[#EDEAE0] last:border-0">
                  <td className="p-3 font-medium">{o.orderNumber}<div className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleString()}</div></td>
                  <td className="p-3">{o.customerName}<div className="text-xs text-slate-400">{o.phone}</div></td>
                  <td className="p-3 text-slate-500">{o.city}</td>
                  <td className="p-3 font-medium">{formatMoney(o.total)}</td>
                  <td className="p-3 text-slate-500">{o.paymentMethod === 'cod' ? 'COD' : 'WhatsApp'}</td>
                  <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${o.status === 'delivered' ? 'bg-forest/10 text-forest' : o.status === 'cancelled' ? 'bg-sale/10 text-sale' : 'bg-amber-100 text-amber-800'}`}>{o.status}</span></td>
                  <td className="p-3"><div className="flex gap-1">
                    <button type="button" onClick={() => setExpanded(expanded === o.id ? null : o.id)} className="rounded-lg border border-[#D8D2C4] px-3 py-1.5 text-xs">Details</button>
                    <select value={o.status} onChange={e => setStatus(o.id, e.target.value as OrderStatus)} className={`${inputCls} w-32`} aria-label={`Status for ${o.orderNumber}`}>
                      {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div></td>
                </tr>
                {expanded === o.id && (
                  <tr key={`${o.id}-detail`} className="bg-cream/50">
                    <td colSpan={7} className="p-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Ship to</p>
                          <p className="mt-1 text-sm">{o.customerName} · {o.phone}{o.whatsapp ? ` · WhatsApp ${o.whatsapp}` : ''}</p>
                          <p className="text-sm">{o.city}, {o.address}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Items</p>
                          <ul className="mt-1 space-y-1 text-sm">
                            {o.items.map((it, i) => <li key={i}>{it.quantity} × {it.name}{it.size ? ` (${it.size})` : ''} — {formatMoney(it.price * it.quantity)}</li>)}
                          </ul>
                        </div>
                      </div>
                      <dl className="mt-3 space-y-1 text-sm">
                        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(o.subtotal)}</dd></div>
                        {o.discount > 0 && <div className="flex justify-between text-sale"><dt>Discount</dt><dd>−{formatMoney(o.discount)}</dd></div>}
                        <div className="flex justify-between"><dt>Delivery</dt><dd>{o.deliveryCharge === 0 ? 'Free' : formatMoney(o.deliveryCharge)}</dd></div>
                        <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatMoney(o.total)}</dd></div>
                      </dl>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
