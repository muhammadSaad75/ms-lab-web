// Kapra Corner — Checkout page (Pakistan: COD/WhatsApp, cities, address).
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { ShopSection, Breadcrumbs, Button } from '../../shop/ui'
import { useCart } from '../../components/shop/cart-store'
import { formatMoney, uniqueId } from '../../data/shop/types'
import { shopData } from '../../lib/shopData'

const cities = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Multan', 'Hyderabad', 'Quetta', 'Sialkot', 'Gujranwala', 'Sargodha', 'Bahawalpur', 'Other']

export default function Checkout() {
  const { lines, subtotal, deliveryCharge, total, clear } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', whatsapp: '', city: 'Lahore', address: '', paymentMethod: 'cod' as 'cod' | 'whatsapp' })
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [code, setCode] = useState('')

  const discountedSubtotal = Math.max(0, subtotal - discount)
  const delivery = lines.length === 0 || discountedSubtotal >= 3000 ? 0 : 150
  const grandTotal = discountedSubtotal + delivery

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!/^\+?92[0-9]{10}$/.test(form.phone.replace(/\s/g, '')) && !/^0[0-9]{10}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid Pakistani phone number'
    if (form.paymentMethod === 'whatsapp' && !form.whatsapp.trim()) e.whatsapp = 'WhatsApp number required for this option'
    if (!form.city) e.city = 'City is required'
    if (form.address.trim().length < 10) e.address = 'Enter a complete delivery address'
    return e
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return
    if (lines.length === 0) return
    setSubmitting(true)
    try {
      const now = new Date().toISOString()
      const items = lines.map(l => ({ productId: l.product.id, sku: l.product.sku, name: l.product.name, size: l.size, colour: l.colour, quantity: l.quantity, price: l.product.salePrice!, image: l.product.mainImage }))
      const order = {
        id: uniqueId(),
        orderNumber: `KC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: form.name.trim(),
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim() || null,
        city: form.city,
        address: form.address.trim(),
        items,
        subtotal,
        discount,
        deliveryCharge: delivery,
        total: grandTotal,
        status: 'pending',
        paymentMethod: form.paymentMethod,
        createdAt: now,
      }
      await shopData.create<typeof order>('orders', order)
      clear()
      navigate(`/shop/order-confirmation/${order.id}`)
    } catch (err) {
      setErrors({ _form: err instanceof Error ? err.message : 'Could not place order. Please try again.' })
      setSubmitting(false)
    }
  }

  if (lines.length === 0) {
    return (
      <ShopSection className="pt-10">
        <Breadcrumbs trail={[['Home', '/shop/'], ['Checkout', '/shop/checkout/']]} />
        <div className="rounded-2xl border border-[#D8D2C4] bg-white p-12 text-center">
          <h1 className="text-2xl font-semibold text-charcoal">Nothing to check out</h1>
          <p className="mt-2 text-sm text-slate-500">Your cart is empty. Add products before checking out.</p>
          <Link to="/shop/products/" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-forest px-6 text-sm font-medium text-cream">Go to products</Link>
        </div>
      </ShopSection>
    )
  }

  function field(name: keyof typeof form, label: string, error?: string, type = 'text', placeholder = '', required = true) {
    return (
      <div>
        <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-charcoal">{label}{required && <span className="text-sale"> *</span>}</label>
        <input
          id={name}
          type={type}
          value={form[name]}
          onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
          placeholder={placeholder}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${name}-err` : undefined}
          className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-charcoal outline-none focus:border-forest ${errors[name] ? 'border-sale' : 'border-[#D8D2C4]'}`}
        />
        {errors[name] && <p id={`${name}-err`} role="alert" className="mt-1 flex items-center gap-1 text-xs text-sale"><AlertCircle className="h-3.5 w-3.5" aria-hidden />{errors[name]}</p>}
      </div>
    )
  }

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['Cart', '/shop/cart/'], ['Checkout', '/shop/checkout/']]} />
      <h1 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">Checkout</h1>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]" noValidate>
        <div className="space-y-6">
          {errors._form && <div role="alert" className="rounded-xl border border-sale/40 bg-sale/5 p-4 text-sm text-sale">{errors._form}</div>}
          <fieldset>
            <legend className="mb-3 text-lg font-semibold text-charcoal">Delivery information</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {field('name', 'Full name')}
              {field('phone', 'Phone number', errors.phone, 'tel', '+92 300 1234567')}
              {field('whatsapp', 'WhatsApp number (optional)', errors.whatsapp, 'tel', '+92 300 1234567')}
              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-charcoal">City<span className="text-sale"> *</span></label>
                <select id="city" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-charcoal outline-none focus:border-forest ${errors.city ? 'border-sale' : 'border-[#D8D2C4]'}`}>
                  {cities.map(c => <option key={c}>{c}</option>)}
                </select>
                {errors.city && <p role="alert" className="mt-1 text-xs text-sale">{errors.city}</p>}
              </div>
              <div className="sm:col-span-2">
                {field('address', 'Complete delivery address', errors.address, 'text', 'House, street, area, landmark', false)}
              </div>
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-lg font-semibold text-charcoal">Payment method</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm ${form.paymentMethod === 'cod' ? 'border-forest bg-forest/5' : 'border-[#D8D2C4]'}`}>
                <input type="radio" name="payment" checked={form.paymentMethod === 'cod'} onChange={() => setForm(f => ({ ...f, paymentMethod: 'cod' }))} className="accent-forest" />
                <span>Cash on Delivery</span>
              </label>
              <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm ${form.paymentMethod === 'whatsapp' ? 'border-forest bg-forest/5' : 'border-[#D8D2C4]'}`}>
                <input type="radio" name="payment" checked={form.paymentMethod === 'whatsapp'} onChange={() => setForm(f => ({ ...f, paymentMethod: 'whatsapp' }))} className="accent-forest" />
                <span>WhatsApp order confirmation</span>
              </label>
            </div>
          </fieldset>
          <div>
            <label htmlFor="coupon" className="mb-1.5 block text-sm font-medium text-charcoal">Coupon code (optional)</label>
            <div className="flex gap-2">
              <input id="coupon" value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="SUMMER50" className="min-h-11 flex-1 rounded-xl border border-[#D8D2C4] bg-white px-4 text-sm outline-none focus:border-forest" />
              <Button type="button" variant="cream" onClick={() => applyCoupon()}>Apply</Button>
            </div>
          </div>
        </div>
        <aside className="h-fit rounded-2xl border border-[#D8D2C4] bg-white p-6">
          <h2 className="text-lg font-semibold text-charcoal">Order summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {lines.map(l => (
              <li key={l.key} className="flex justify-between gap-3">
                <span className="text-slate-600">{l.quantity} × {l.product.name}{l.size ? ` (${l.size})` : ''}</span>
                <span className="shrink-0 font-medium text-charcoal">{formatMoney(l.product.salePrice! * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-[#D8D2C4] pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-sale"><dt>Discount</dt><dd>−{formatMoney(discount)}</dd></div>}
            <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery === 0 ? 'Free' : formatMoney(delivery)}</dd></div>
            <div className="flex justify-between pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(grandTotal)}</dd></div>
          </dl>
          <Button type="submit" className="mt-6 w-full" disabled={submitting}>{submitting ? 'Placing order…' : 'Place order'}</Button>
          <p className="mt-3 text-center text-xs text-slate-400">No payment is charged for Cash on Delivery. You pay the courier on delivery.</p>
        </aside>
      </form>
    </ShopSection>
  )

  function applyCoupon() {
    setErrors({})
    // Client-side preview against the promotions list; server-side validation applies on order save.
    void shopData.list<{ id: string; code: string | null; type: 'percent' | 'fixed'; value: number; status: string }>('promotions')
      .then(r => {
        const p = r.data.find(x => x.code?.toUpperCase() === code && x.status === 'active')
        if (!p) { setCode(''); setErrors({ coupon: 'Invalid or expired coupon code' }); return }
        if (p.type === 'percent') setDiscount(Math.round(subtotal * (p.value / 100)))
        else setDiscount(Math.min(p.value, subtotal))
        setCode('')
      })
      .catch(() => {})
  }
}
