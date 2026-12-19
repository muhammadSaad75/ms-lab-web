// Kapra Corner — Contact Us page.
import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { ShopSection, SectionHeading, Breadcrumbs } from '../../shop/ui'
import { settings } from '../../data/shop/data'
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react'

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      setError('Please fill in your name, phone and message.')
      return
    }
    setError('')
    setSent(true)
  }

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['Contact Us', '/shop/contact/']]} />
      <SectionHeading page eyebrow="Contact" title="Get in touch" desc="Questions about an order, sizing or delivery? Reach us — we reply promptly." />
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-[#D8D2C4] bg-white p-4"><Phone className="h-5 w-5 text-forest" aria-hidden /><div><p className="text-xs text-slate-400">Phone</p><p className="font-medium text-charcoal">{settings.phone}</p></div></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#D8D2C4] bg-white p-4"><Mail className="h-5 w-5 text-forest" aria-hidden /><div><p className="text-xs text-slate-400">Email</p><p className="font-medium text-charcoal">{settings.email}</p></div></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#D8D2C4] bg-white p-4"><MapPin className="h-5 w-5 text-forest" aria-hidden /><div><p className="text-xs text-slate-400">Location</p><p className="font-medium text-charcoal">Pakistan — Cash on Delivery available</p></div></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#D8D2C4] bg-white p-4"><MessageCircle className="h-5 w-5 text-forest" aria-hidden /><div><p className="text-xs text-slate-400">WhatsApp</p><p className="font-medium text-charcoal">{settings.whatsappNumber}</p></div></div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#D8D2C4] bg-white p-6">
          {sent && <div role="status" className="rounded-xl border border-forest/40 bg-forest/5 p-3 text-sm text-forest">Thank you! Your message has been sent. We will reply shortly.</div>}
          {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-sale/40 bg-sale/5 p-3 text-sm text-sale"><AlertCircle className="h-4 w-4" aria-hidden />{error}</div>}
          <div><label htmlFor="c-name" className="mb-1.5 block text-sm font-medium text-charcoal">Name</label><input id="c-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="min-h-12 w-full rounded-xl border border-[#D8D2C4] bg-white px-4 text-sm outline-none focus:border-forest" /></div>
          <div><label htmlFor="c-phone" className="mb-1.5 block text-sm font-medium text-charcoal">Phone / WhatsApp</label><input id="c-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="min-h-12 w-full rounded-xl border border-[#D8D2C4] bg-white px-4 text-sm outline-none focus:border-forest" /></div>
          <div><label htmlFor="c-msg" className="mb-1.5 block text-sm font-medium text-charcoal">Message</label><textarea id="c-msg" rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} className="w-full rounded-xl border border-[#D8D2C4] bg-white px-4 py-3 text-sm outline-none focus:border-forest" /></div>
          <button type="submit" className="inline-flex min-h-11 items-center rounded-full bg-forest px-6 text-sm font-medium text-cream">Send message</button>
        </form>
      </div>
    </ShopSection>
  )
}
