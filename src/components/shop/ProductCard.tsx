// Kapra Corner product card.
import { Link } from 'react-router-dom'
import { ArrowUpRight, ShoppingBag } from 'lucide-react'
import type { ProductView } from '../../data/shop/types'
import { ProductImage } from './ProductImage'
import { Price } from './Price'

export function ProductCard({ product, index = 0 }: { product: ProductView; index?: number }) {
  const badge = product.status === 'draft' ? 'Draft' : product.stock === 0 ? 'Out of stock' : product.saleActive ? `${product.discountPercent}% off` : product.newArrival ? 'New arrival' : null
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#D8D2C4] bg-white transition-shadow hover:shadow-lg">
      <Link to={`/shop/products/${product.slug}/`} className="block" aria-label={`View ${product.name}`}>
        <div className="relative aspect-[4/5] overflow-hidden bg-[#EDEAE0]">
          <ProductImage src={product.mainImage} alt={product.imageAlt || `${product.name} — Kapra Corner`} className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
          {badge && (
            <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white ${product.stock === 0 ? 'bg-slate-700' : product.saleActive ? 'bg-sale' : product.newArrival ? 'bg-forest' : 'bg-charcoal'}`}>
              {badge}
            </span>
          )}
          {!product.stock && <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-semibold text-white">Out of stock</span>}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">{product.category}{product.subcategory ? ` · ${product.subcategory}` : ''}</p>
          <h3 className="mt-1 text-base font-semibold text-charcoal">{product.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">{product.shortDescription}</p>
          <div className="mt-2"><Price product={product} /></div>
        </div>
      </Link>
      <button
        type="button"
        aria-label={`Add ${product.name} to cart`}
        disabled={product.stock === 0}
        className="absolute bottom-4 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-forest text-cream shadow-lg transition hover:bg-sale disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ShoppingBag className="h-4 w-4" aria-hidden />
      </button>
    </article>
  )
}

export function FeaturedProduct({ product }: { product: ProductView }) {
  return (
    <article className="grid overflow-hidden rounded-2xl border border-[#D8D2C4] bg-white md:grid-cols-2">
      <div className="aspect-[4/3] md:aspect-auto">
        <ProductImage src={product.mainImage} alt={product.imageAlt || product.name} className="h-full w-full" />
      </div>
      <div className="flex flex-col p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">{product.category}{product.subcategory ? ` · ${product.subcategory}` : ''}</p>
        <h3 className="mt-2 text-2xl font-semibold text-charcoal">{product.name}</h3>
        <p className="mt-2 text-sm text-slate-600">{product.shortDescription}</p>
        <div className="mt-4"><Price product={product} /></div>
        <Link to={`/shop/products/${product.slug}/`} className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest hover:text-sale">
          View product <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </article>
  )
}
