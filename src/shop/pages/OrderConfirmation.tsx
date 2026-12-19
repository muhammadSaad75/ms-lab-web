// Kapra Corner — Order Confirmation page.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { ShopSection, Breadcrumbs } from '../../shop/ui'
import { shopData } from '../../lib/shopData'
import type { Order } from '../../data/shop/types'
import { formatMoney } from '../../data/shop/types'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    let cancelled = false
    if (orderId) {
      shopData.list<Order>('orders', { limit: 1000 })
        .then(r => { if (!cancelled) setOrder(r.data.find(o => o.id === orderId) ?? null) })
        .catch(() => {})
    }
    return () => { cancelled = true }
  }, [orderId])

  if (!order) return <ShopSection className="pt-10"><Breadcrumbs trail={[['Home', '/shop/'], ['Order confirmation', '/shop/order-confirmation/']]} /><p className="py-20 text-center text-sm text-slate-500">Loading order…</p></ShopSection>

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['Order confirmation', `/shop/order-confirmation/${order.id}/`]]} />
      <div className="mx-auto max-w-3xl text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-forest" aria-hidden />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">Thank you, {order.customerName}!</h1>
        <p className="mt-3 text-base text-slate-600">Your order <strong>{order.orderNumber}</strong> has been placed and is pending confirmation.</p>
        <p className="mt-1 text-sm text-slate-500">Order status: <span className="font-semibold text-charcoal">{order.status}</span></p>
        <p className="mt-1 text-sm text-slate-500">Payment: {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'WhatsApp confirmation'}</p>
      </div>
      <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <h2 className="text-lg font-semibold text-charcoal">Order details</h2>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-400">Name</dt><dd className="font-medium text-charcoal">{order.customerName}</dd></div>
          <div><dt className="text-slate-400">Phone</dt><dd className="font-medium text-charcoal">{order.phone}</dd></div>
          <div><dt className="text-slate-400">City</dt><dd className="font-medium text-charcoal">{order.city}</dd></div>
          <div><dt className="text-slate-400">Address</dt><dd className="font-medium text-charcoal">{order.address}</dd></div>
        </dl>
        <ul className="mt-6 divide-y divide-[#D8D2C4] border-t border-[#D8D2C4]">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between gap-3 py-3 text-sm">
              <span className="text-slate-600">{item.quantity} × {item.name}{item.size ? ` (${item.size})` : ''}</span>
              <span className="shrink-0 font-medium text-charcoal">{formatMoney(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-[#D8D2C4] pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-sale"><dt>Discount</dt><dd>−{formatMoney(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.deliveryCharge === 0 ? 'Free' : formatMoney(order.deliveryCharge)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatMoney(order.total)}</dd></div>
        </dl>
        <p className="mt-4 text-xs text-slate-400">We will contact you on {order.phone} to confirm your order. Thank you for shopping with Kapra Corner.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/shop/products/" className="inline-flex min-h-11 items-center rounded-full bg-forest px-6 text-sm font-medium text-cream">Continue shopping <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          <Link to="/shop/contact/" className="inline-flex min-h-11 items-center rounded-full border border-[#D8D2C4] bg-white px-6 text-sm font-medium text-charcoal">Contact support</Link>
        </div>
      </div>
    </ShopSection>
  )
}
