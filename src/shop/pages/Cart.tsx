// Kapra Corner — Shopping Cart page.
import { Link } from 'react-router-dom'
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { ShopSection, Breadcrumbs, Button } from '../../shop/ui'
import { ProductImage } from '../../components/shop/ProductImage'
import { Price } from '../../components/shop/Price'
import { useCart } from '../../components/shop/cart-store'
import { formatMoney } from '../../data/shop/types'

export default function Cart() {
  const { lines, setQty, remove, subtotal, deliveryCharge, total } = useCart()

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['Cart', '/shop/cart/']]} />
      <h1 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">Your Cart</h1>
      {lines.length === 0 ? (
        <div className="mt-8">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#D8D2C4] bg-white p-12 text-center">
            <ShoppingBag className="h-10 w-10 text-slate-300" aria-hidden />
            <p className="text-lg font-semibold text-charcoal">Your cart is empty</p>
            <p className="text-sm text-slate-500">Discover the collection and add your favourite pieces.</p>
            <Link to="/shop/products/" className="inline-flex min-h-11 items-center rounded-full bg-forest px-6 text-sm font-medium text-cream">Browse products <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <ul className="divide-y divide-[#D8D2C4]">
              {lines.map(line => (
                <li key={line.key} className="flex gap-4 py-5">
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-[#D8D2C4] bg-[#EDEAE0]">
                    <ProductImage src={line.product.mainImage} alt={line.product.name} className="h-full w-full" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link to={`/shop/products/${line.product.slug}/`} className="font-medium text-charcoal hover:text-forest">{line.product.name}</Link>
                        <p className="mt-1 text-xs text-slate-500">
                          {line.size && <>Size: {line.size} · </>}{line.colour && <>Colour: {line.colour} · </>}SKU {line.product.sku}
                        </p>
                      </div>
                      <button type="button" aria-label={`Remove ${line.product.name}`} onClick={() => remove(line.key)} className="text-slate-400 hover:text-sale"><Trash2 className="h-4 w-4" aria-hidden /></button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-center rounded-full border border-[#D8D2C4]">
                        <button type="button" aria-label="Decrease" onClick={() => setQty(line.key, line.quantity - 1)} className="flex h-9 w-9 items-center justify-center rounded-full">−</button>
                        <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{line.quantity}</span>
                        <button type="button" aria-label="Increase" onClick={() => setQty(line.key, line.quantity + 1)} className="flex h-9 w-9 items-center justify-center rounded-full">+</button>
                      </div>
                      <p className="font-semibold text-charcoal">{formatMoney(line.product.salePrice! * line.quantity)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link to="/shop/products/" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-forest"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden />Continue shopping</Link>
          </div>
          <aside className="h-fit rounded-2xl border border-[#D8D2C4] bg-white p-6">
            <h2 className="text-lg font-semibold text-charcoal">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{deliveryCharge === 0 ? 'Free' : formatMoney(deliveryCharge)}</dd></div>
              <div className="flex justify-between border-t border-[#D8D2C4] pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(total)}</dd></div>
            </dl>
            <Button to="/shop/checkout" className="mt-6 w-full">Proceed to checkout <ArrowRight className="h-4 w-4" aria-hidden /></Button>
            <p className="mt-3 text-center text-xs text-slate-400">Cash on Delivery available across Pakistan.</p>
          </aside>
        </div>
      )}
    </ShopSection>
  )
}
