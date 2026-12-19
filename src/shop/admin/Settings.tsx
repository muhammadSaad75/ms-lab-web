// Kapra Corner admin — Settings: store configuration (delivery fees, contact, low stock).
import { useEffect, useState } from 'react'
import { PageTitle, inputCls, labelCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Settings } from '../../data/shop/types'

export default function Settings() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    shopData.list<Settings>('settings').then(r => { if (!cancelled) setSettings(r.data[0] ?? null) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  async function save(patch: Partial<Settings>) {
    if (!settings) return
    try {
      await shopData.update<Settings>('settings', settings.id, patch)
      setSettings(s => s ? { ...s, ...patch } : s)
      setMessage('Settings saved.')
    } catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  if (!settings) return <p className="text-sm text-slate-500">Loading settings…</p>

  return (
    <div>
      <PageTitle title="Settings" desc="Store configuration — delivery fees, contact details, low-stock threshold." />
      {message && <p role="status" className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">{message}</p>}
      <div className="max-w-2xl space-y-4 rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="s-name" className={labelCls}>Store name</label><input id="s-name" value={settings.siteName} onChange={e => save({ siteName: e.target.value })} className={inputCls} /></div>
          <div><label htmlFor="s-tag" className={labelCls}>Tagline</label><input id="s-tag" value={settings.tagline} onChange={e => save({ tagline: e.target.value })} className={inputCls} /></div>
          <div><label htmlFor="s-ccy" className={labelCls}>Currency</label><input id="s-ccy" value={settings.currency} onChange={e => save({ currency: e.target.value })} className={inputCls} /></div>
          <div><label htmlFor="s-delivery" className={labelCls}>Delivery charge (Rs.)</label><input id="s-delivery" type="number" min={0} value={settings.deliveryCharge} onChange={e => save({ deliveryCharge: Number(e.target.value) })} className={inputCls} /></div>
          <div><label htmlFor="s-free" className={labelCls}>Free delivery over (Rs.)</label><input id="s-free" type="number" min={0} value={settings.freeDeliveryThreshold} onChange={e => save({ freeDeliveryThreshold: Number(e.target.value) })} className={inputCls} /></div>
          <div><label htmlFor="s-low" className={labelCls}>Low-stock threshold</label><input id="s-low" type="number" min={1} value={settings.lowStockThreshold} onChange={e => save({ lowStockThreshold: Number(e.target.value) })} className={inputCls} /></div>
          <div><label htmlFor="s-phone" className={labelCls}>Phone</label><input id="s-phone" value={settings.phone} onChange={e => save({ phone: e.target.value })} className={inputCls} /></div>
          <div><label htmlFor="s-wa" className={labelCls}>WhatsApp number</label><input id="s-wa" value={settings.whatsappNumber} onChange={e => save({ whatsappNumber: e.target.value })} className={inputCls} /></div>
          <div><label htmlFor="s-email" className={labelCls}>Email</label><input id="s-email" value={settings.email} onChange={e => save({ email: e.target.value })} className={inputCls} /></div>
        </div>
        <div><label htmlFor="s-addr" className={labelCls}>Address</label><input id="s-addr" value={settings.address} onChange={e => save({ address: e.target.value })} className={inputCls} /></div>
        <p className="text-xs text-slate-400">Changes apply immediately to the storefront. In production, data changes are committed to the database and redeployed.</p>
      </div>
    </div>
  )
}
