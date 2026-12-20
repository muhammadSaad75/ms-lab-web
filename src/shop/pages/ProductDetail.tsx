// Kapra Corner — Product Details page.
import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShoppingBag, Check, Minus, Plus, Truck, RotateCcw, MessageCircle, Send } from 'lucide-react'
import { ShopSection, Breadcrumbs, StarRating } from '../../shop/ui'
import { ProductImage } from '../../components/shop/ProductImage'
import { Price } from '../../components/shop/Price'
import { useCart } from '../../components/shop/cart-store'
import { useShopProduct } from '../useShopCollection'
import NotFound from '../../pages/NotFound'

export default function ProductDetail() {
  const { slug } = useParams()
  const { product, loading, error } = useShopProduct(slug)
  const [size, setSize] = useState<string | null>(null)
  const [colour, setColour] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { add } = useCart()

  if (!slug) return <NotFound />
  if (loading) {
    return (
      <ShopSection className="pt-10">
        <div className="flex items-center justify-center py-20">
          <div className="animate-pulse rounded-full bg-[#D8D2C4] h-12 w-12" aria-hidden />
        </div>
      </ShopSection>
    )
  }

  if (error) {
    return (
      <ShopSection className="pt-10 text-center py-20">
        <p className="text-sm text-slate-500">Unable to load product.</p>
        <button onClick={() => window.location.reload()} className="mt-3 rounded bg-forest px-4 py-2 text-sm text-cream">Reload</button>
      </ShopSection>
    )
  }

  if (!product) return <NotFound />

  useEffect(() => {
    document.title = `${product.name} — Kapra Corner`
  }, [product])

  const inStock = product.stock > 0 && product.status === 'active'
  const images: string[] = Array.isArray(product.images) ? product.images : []
  const sizes: string[] = Array.isArray(product.sizes) ? product.sizes : []
  const colours: string[] = Array.isArray(product.colours) ? product.colours : []
  const canAdd = inStock && qty > 0 && (!size || sizes.includes(size)) && (!colour || colours.includes(colour))

  function handleAdd() {
    if (!product) return
    if (!canAdd) return
    add(product, qty, size, colour)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  function handleWhatsApp() {
    const phone = '923497473897'
    const sale = product!.salePrice != null && product!.salePrice < product!.originalPrice
    const price = sale ? product!.salePrice : product!.originalPrice
    const sizePart = size ? ` Size: ${size}` : ''
    const colourPart = colour ? ` Colour: ${colour}` : ''
    const text = `Hi! I'm interested in *${product!.name}* from Kapra Corner.${sizePart}${colourPart} Quantity: ${qty} — Rs. ${price!.toLocaleString()}. Can you share more details?`
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['Products', '/shop/products/'], [product.name, `/shop/products/${product.slug}/`]]} />
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-[#D8D2C4] bg-white">
          <ProductImage src={product.mainImage} alt={product.imageAlt || product.name} className="aspect-[4/5]" />
          {images.length > 1 && (
            <div className="flex gap-2 border-t border-[#D8D2C4] p-3">
              {images.map(img => (
                <div key={img} className="h-16 w-16 overflow-hidden rounded-lg border border-[#D8D2C4] bg-[#EDEAE0]">
                  <ProductImage src={img} alt={product.name} className="h-full w-full" />
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sale">{product.brand}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StarRating value={4} />
            <span className="text-xs text-slate-500">· {product.sku}</span>
          </div>
          <p className="mt-4 text-base text-slate-600">{product.shortDescription}</p>
          <div className="mt-4"><Price product={product} /></div>
          <p className="mt-1 text-xs text-slate-500">{inStock ? `${product.stock} in stock` : product.status === 'out-of-stock' ? 'Out of stock' : 'Currently unavailable'}</p>

          <div className="mt-6">
            <p className="text-sm font-semibold text-charcoal">Size</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {sizes.map(s => (
                <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s} className={`min-h-11 min-w-12 rounded-full border text-sm ${size === s ? 'border-forest bg-forest text-cream' : 'border-[#D8D2C4] bg-white text-charcoal hover:border-forest'}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-charcoal">Colour</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {colours.map(c => (
                <button key={c} type="button" onClick={() => setColour(c)} aria-pressed={colour === c} className={`rounded-full border px-4 py-2 text-sm ${colour === c ? 'border-forest bg-forest text-cream' : 'border-[#D8D2C4] bg-white text-charcoal hover:border-forest'}`}>{c}</button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-[#D8D2C4] bg-white">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty(q => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal"><Minus className="h-4 w-4" aria-hidden /></button>
              <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty(q => Math.min(q + 1, Math.max(1, product.stock)))} className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal"><Plus className="h-4 w-4" aria-hidden /></button>
            </div>
            <button type="button" onClick={handleAdd} disabled={!canAdd} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-forest px-6 text-sm font-medium text-cream transition hover:bg-sale disabled:cursor-not-allowed disabled:opacity-40">
              {added ? <><Check className="h-4 w-4" aria-hidden /> Added</> : <><ShoppingBag className="h-4 w-4" aria-hidden /> Add to cart</>}
            </button>
            <button type="button" onClick={handleWhatsApp} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-medium text-white transition hover:bg-[#1eb756]">
              <Send className="h-4 w-4" aria-hidden /> WhatsApp
            </button>
          </div>

          <ul className="mt-8 space-y-3 border-t border-[#D8D2C4] pt-6 text-sm text-slate-600">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-forest" aria-hidden />Free delivery over Rs. 3,000 · Rs. 150 elsewhere</li>
            <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-forest" aria-hidden />30-day returns &amp; exchanges</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-forest" aria-hidden />WhatsApp support for help and order updates</li>
          </ul>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-semibold text-charcoal">Description</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">{product.description}</p>
          <h2 className="mt-8 text-2xl font-semibold text-charcoal">Details &amp; specifications</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <Spec label="Category" value={product.category} />
            <Spec label="Subcategory" value={product.subcategory ?? '—'} />
            <Spec label="Brand" value={product.brand} />
            <Spec label="Sizes" value={sizes.join(', ')} />
            <Spec label="Colours" value={colours.join(', ')} />
            <Spec label="Stock" value={`${product.stock} available`} />
          </dl>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-charcoal">Q &amp; A</h2>
          <p className="mt-4 text-sm text-slate-600">Can I exchange a product? Yes — exchanges are available within 30 days of delivery, provided the item is unworn and in original packaging.</p>
          <p className="mt-4 text-sm text-slate-600">Do you offer Cash on Delivery? Yes, COD is available across Pakistan.</p>
          <p className="mt-4 text-sm text-slate-600">How long does delivery take? Typically 2–4 working days within major cities.</p>
        </div>
      </div>
    </ShopSection>
  )
}

function Spec({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-[#D8D2C4] bg-white p-3"><dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</dt><dd className="mt-1 text-sm font-medium text-charcoal">{value}</dd></div>
}
