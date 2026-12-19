// Kapra Corner admin — Customers.
import { useEffect, useMemo, useState } from 'react'
import { PageTitle, Empty, inputCls } from './admin-ui'
import { shopData } from '../../lib/shopData'
import type { Customer } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    let cancelled = false
    shopData.list<Customer>('customers', { limit: 1000 }).then(r => { if (!cancelled) setCustomers(r.data) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  const filtered = customers.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search))

  return (
    <div>
      <PageTitle title="Customers" desc="Buyers and their order history." />
      <div className="mb-4">
        <label htmlFor="c-search" className="sr-only">Search customers</label>
        <input id="c-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or phone…" className={`${inputCls} max-w-sm`} />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">City</th><th className="p-3">Orders</th><th className="p-3">Total spent</th><th className="p-3">Last order</th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={6} className="p-6"><Empty text="No customers match your search." /></td></tr> : filtered.map(c => (
              <tr key={c.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3 text-slate-500">{c.phone}</td>
                <td className="p-3 text-slate-500">{c.city}</td>
                <td className="p-3">{c.orders}</td>
                <td className="p-3 font-medium">{formatMoney(c.totalSpent)}</td>
                <td className="p-3 text-slate-500">{c.lastOrder ? new Date(c.lastOrder).toLocaleDateString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
