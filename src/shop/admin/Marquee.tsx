// Kapra Corner admin — Marquee manager: messages, order, enable/disable, colors.
import { useEffect, useState } from 'react'
import { PageTitle, Empty, inputCls, labelCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { MarqueeMessage } from '../../data/shop/types'
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react'

const empty = { text: '', enabled: true, background: '#263C32', color: '#F2EFE7', order: '0' }

export default function MarqueeAdmin() {
  const [messages, setMessages] = useState<MarqueeMessage[]>([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    shopData.list<MarqueeMessage>('marquee', { limit: 1000 }).then(r => { if (!cancelled) setMessages(r.data) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  function edit(m: MarqueeMessage) { setEditing(m.id); setForm({ text: m.text, enabled: m.enabled, background: m.background, color: m.color, order: String(m.order) }) }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.text.trim()) { setMessage('Message text is required.'); return }
    const payload = { text: form.text.trim(), enabled: form.enabled, background: form.background, color: form.color, order: Number(form.order) || 0 }
    try {
      if (editing) { await shopData.update<MarqueeMessage>('marquee', editing, payload); setMessage('Message updated.') }
      else { await shopData.create<MarqueeMessage>('marquee', { id: crypto.randomUUID(), ...payload }); setMessage('Message added.') }
      setForm(empty); setEditing(null)
      const r = await shopData.list<MarqueeMessage>('marquee', { limit: 1000 })
      setMessages(r.data)
    } catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  async function remove(id: string) {
    if (!confirm('Delete this marquee message?')) return
    try { await shopData.remove('marquee', id); setMessages(prev => prev.filter(m => m.id !== id)); setMessage('Message deleted.') }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Delete failed.') }
  }

  async function toggle(id: string, enabled: boolean) {
    try { await shopData.update<MarqueeMessage>('marquee', id, { enabled }); setMessages(prev => prev.map(m => m.id === id ? { ...m, enabled } : m)) }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Update failed.') }
  }

  async function move(id: string, dir: -1 | 1) {
    const sorted = [...messages].sort((a, b) => a.order - b.order)
    const i = sorted.findIndex(m => m.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= sorted.length) return
    const copy = [...sorted]
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    const next = copy.map((m, idx) => ({ ...m, order: idx + 1 }))
    setMessages(next)
    try {
      for (const m of next) await shopData.update<MarqueeMessage>('marquee', m.id, { order: m.order })
    } catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Order update failed.') }
  }

  return (
    <div>
      <PageTitle title="Marquee Manager" desc="Announcement bar messages. Edit, reorder, enable/disable and set colors." />
      {message && <p role="status" className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">{message}</p>}
      <form onSubmit={submit} className="mb-6 space-y-4 rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <h2 className="font-semibold">{editing ? 'Edit message' : 'New message'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label htmlFor="m-text" className={labelCls}>Message text *</label><input id="m-text" value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} placeholder="BIG SALE: UP TO 50% OFF!" className={inputCls} /></div>
          <div><label htmlFor="m-bg" className={labelCls}>Background color</label><input id="m-bg" type="color" value={form.background} onChange={e => setForm(f => ({ ...f, background: e.target.value }))} className={`${inputCls} h-11`} /></div>
          <div><label htmlFor="m-color" className={labelCls}>Text color</label><input id="m-color" type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} className={`${inputCls} h-11`} /></div>
          <div><label htmlFor="m-order" className={labelCls}>Order</label><input id="m-order" value={form.order} onChange={e => setForm(f => ({ ...f, order: e.target.value }))} className={inputCls} /></div>
          <label className="flex items-end gap-2 pb-2.5 text-sm"><input type="checkbox" checked={form.enabled} onChange={e => setForm(f => ({ ...f, enabled: e.target.checked }))} /> Enabled</label>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream">{editing ? 'Update' : 'Add'}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm(empty) }} className="rounded-full border border-[#D8D2C4] bg-white px-5 py-2.5 text-sm">Cancel</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Order</th><th className="p-3">Message</th><th className="p-3">Enabled</th><th className="p-3">Colors</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {messages.length === 0 ? <tr><td colSpan={5} className="p-6"><Empty text="No marquee messages yet." /></td></tr> : [...messages].sort((a, b) => a.order - b.order).map((m, i) => (
              <tr key={m.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3"><div className="flex items-center gap-1"><GripVertical className="h-4 w-4 text-slate-300" aria-hidden /><span className="text-slate-400">{m.order}</span></div></td>
                <td className="p-3 font-medium">{m.text}</td>
                <td className="p-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={m.enabled} onChange={e => toggle(m.id, e.target.checked)} /> on</label></td>
                <td className="p-3"><span className="inline-flex items-center gap-1"><span className="inline-block h-4 w-4 rounded-full border" style={{ backgroundColor: m.background }} /><span className="inline-block h-4 w-4 rounded-full border" style={{ backgroundColor: m.color }} /></span></td>
                <td className="p-3"><div className="flex gap-1">
                  <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(m.id, -1)} className="rounded-lg border border-[#D8D2C4] p-2 disabled:opacity-30">↑</button>
                  <button type="button" aria-label="Move down" disabled={i === messages.length - 1} onClick={() => move(m.id, 1)} className="rounded-lg border border-[#D8D2C4] p-2 disabled:opacity-30">↓</button>
                  <button type="button" aria-label={`Edit ${m.text}`} onClick={() => edit(m)} className="rounded-lg border border-[#D8D2C4] p-2 hover:bg-forest/10"><Pencil className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Delete ${m.text}`} onClick={() => remove(m.id)} className="rounded-lg border border-[#D8D2C4] p-2 text-sale hover:bg-sale/10"><Trash2 className="h-4 w-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
