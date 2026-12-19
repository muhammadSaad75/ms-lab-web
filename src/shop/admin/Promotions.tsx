// Kapra Corner admin — Promotions / discount campaigns.
import { useEffect, useState } from 'react'
import { PageTitle, Empty, inputCls, labelCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Promotion } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const empty = { title: '', code: '', type: 'percent' as 'percent' | 'fixed', value: '', startsAt: '', endsAt: '', status: 'active' as 'active' | 'expired' | 'draft' }

export default function Promotions() {
  const [promos, setPromos] = useState<Promotion[]>([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    shopData.list<Promotion>('promotions', { limit: 1000 }).then(r => { if (!cancelled) setPromos(r.data) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  function edit(p: Promotion) { setEditing(p.id); setForm({ title: p.title, code: p.code ?? '', type: p.type, value: String(p.value), startsAt: p.startsAt ?? '', endsAt: p.endsAt ?? '', status: p.status }) }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (form.code && !/^[A-Za-z0-9_-]{2,}$/.test(form.code.trim())) e.code = 'Code must be 2+ letters, numbers, - or _'
    if (!form.value || Number(form.value) <= 0) e.value = 'Value must be greater than 0'
    if (form.type === 'percent' && Number(form.value) > 100) e.value = 'Percentage cannot exceed 100'
    return e
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const err = validate()
    setMessage('')
    if (Object.keys(err).length) { setMessage(`Validation: ${Object.values(err).join(' ')}`); return }
    const payload = { title: form.title.trim(), code: form.code?.trim() ? form.code.trim().toUpperCase() : null, type: form.type, value: Number(form.value), startsAt: form.startsAt || null, endsAt: form.endsAt || null, status: form.status }
    try {
      if (editing) { await shopData.update<Promotion>('promotions', editing, payload); setMessage('Promotion updated.') }
      else { await shopData.create<Promotion>('promotions', { id: crypto.randomUUID(), ...payload }); setMessage('Promotion created.') }
      setForm(empty); setEditing(null)
      const r = await shopData.list<Promotion>('promotions', { limit: 1000 })
      setPromos(r.data)
    } catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  async function remove(id: string) {
    if (!confirm('Delete this promotion?')) return
    try { await shopData.remove('promotions', id); setPromos(prev => prev.filter(p => p.id !== id)); setMessage('Promotion deleted.') }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Delete failed.') }
  }

  return (
    <div>
      <PageTitle title="Promotions" desc="Discount campaigns and coupon codes with start/end dates." />
      {message && <p role="status" className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">{message}</p>}
      <form onSubmit={submit} className="mb-6 space-y-4 rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <h2 className="font-semibold">{editing ? 'Edit promotion' : 'New promotion'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="pr-title" className={labelCls}>Title *</label><input id="pr-title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} /></div>
          <div><label htmlFor="pr-code" className={labelCls}>Coupon code (optional)</label><input id="pr-code" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="SUMMER50" className={inputCls} /></div>
          <div><label htmlFor="pr-type" className={labelCls}>Type</label><select id="pr-type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as 'percent' | 'fixed' }))} className={inputCls}><option value="percent">Percent off</option><option value="fixed">Fixed amount off</option></select></div>
          <div><label htmlFor="pr-value" className={labelCls}>Value *</label><input id="pr-value" inputMode="decimal" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} className={inputCls} /></div>
          <div><label htmlFor="pr-start" className={labelCls}>Starts at (optional)</label><input id="pr-start" type="date" value={form.startsAt} onChange={e => setForm(f => ({ ...f, startsAt: e.target.value }))} className={inputCls} /></div>
          <div><label htmlFor="pr-end" className={labelCls}>Ends at (optional)</label><input id="pr-end" type="date" value={form.endsAt} onChange={e => setForm(f => ({ ...f, endsAt: e.target.value }))} className={inputCls} /></div>
        </div>
        <div><label htmlFor="pr-status" className={labelCls}>Status</label><select id="pr-status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as 'active' | 'expired' | 'draft' }))} className={inputCls}><option value="active">Active</option><option value="draft">Draft</option><option value="expired">Expired</option></select></div>
        <div className="flex gap-2">
          <button type="submit" className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream">{editing ? 'Update' : 'Create'}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm(empty) }} className="rounded-full border border-[#D8D2C4] bg-white px-5 py-2.5 text-sm">Cancel</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Title</th><th className="p-3">Code</th><th className="p-3">Value</th><th className="p-3">Dates</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {promos.length === 0 ? <tr><td colSpan={6} className="p-6"><Empty text="No promotions yet." /></td></tr> : promos.map(p => (
              <tr key={p.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3 font-medium">{p.title}</td>
                <td className="p-3 text-slate-500">{p.code ?? '—'}</td>
                <td className="p-3">{p.type === 'percent' ? `${p.value}% off` : `${formatMoney(p.value)} off`}</td>
                <td className="p-3 text-slate-500">{p.startsAt ? new Date(p.startsAt).toLocaleDateString() : '—'} → {p.endsAt ? new Date(p.endsAt).toLocaleDateString() : 'open'}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.status === 'active' ? 'bg-forest/10 text-forest' : p.status === 'expired' ? 'bg-sale/10 text-sale' : 'bg-slate-100 text-slate-600'}`}>{p.status}</span></td>
                <td className="p-3"><div className="flex gap-1">
                  <button type="button" aria-label={`Edit ${p.title}`} onClick={() => edit(p)} className="rounded-lg border border-[#D8D2C4] p-2 hover:bg-forest/10"><Pencil className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Delete ${p.title}`} onClick={() => remove(p.id)} className="rounded-lg border border-[#D8D2C4] p-2 text-sale hover:bg-sale/10"><Trash2 className="h-4 w-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
