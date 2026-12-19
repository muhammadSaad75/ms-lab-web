// Kapra Corner — collection pages: /shop/men/, /shop/women/, /shop/kids/ plus
// /shop/new-arrivals/, /shop/best-sellers/, /shop/sale/.
import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { ShopSection, SectionHeading, Breadcrumbs } from '../../shop/ui'
import { ProductCard } from '../../components/shop/ProductCard'
import { useShopCollection } from '../useShopCollection'
import { productView, type ProductView } from '../../data/shop/types'
import type { Product } from '../../data/shop/types'

const banners: Record<string, { eyebrow: string; title: string; desc: string }> = {
  men: { eyebrow: "Men's Collection", title: "For Him, By Him", desc: "Heritage shirting, heavyweight tees and tailored blazers in forest green, charcoal and cream." },
  women: { eyebrow: "Women's Collection", title: "Made for Her", desc: "Linen kameez, embroidered tunics, kurtis and shawls in soft natural fabrics." },
  kids: { eyebrow: "Kids Collection", title: "Built for Play", desc: "Comfortable, durable clothing for little ones — jackets, hoodies, shirts and tees." },
  'new-arrivals': { eyebrow: 'New Arrivals', title: "Just Dropped", desc: "The freshest additions to Kapra Corner, made to be noticed first." },
  'best-sellers': { eyebrow: 'Best Sellers', title: "Customers' Favourites", desc: "The styles our customers buy most. Shop the bestsellers of Kapra Corner." },
  sale: { eyebrow: 'Sale & Discounts', title: "Special Discounts", desc: "Selected products at reduced prices. While stocks last." },
}

const categoryName: Record<string, string> = {
  men: "Men's Collection",
  women: "Women's Collection",
  kids: 'Kids Collection',
}

export default function Collection({ mode: modeProp }: { mode?: string }) {
  const { categorySlug } = useParams()
  const mode = modeProp ?? (categorySlug && ['new-arrivals', 'best-sellers', 'sale'].includes(categorySlug) ? categorySlug : null)
  const categorySlugMode = mode ?? categorySlug ?? 'men'
  const isSaleMode = mode === 'sale'

  const { data: productList } = useShopCollection<Product>('products', { limit: 1000 })
  const products: ProductView[] = useMemo(() => {
    const all = productList.map(productView)
    if (mode === 'new-arrivals') return all.filter(p => p.newArrival)
    if (mode === 'best-sellers') return all.filter(p => p.featured)
    if (mode === 'sale') return all.filter(p => p.saleActive)
    const name = categoryName[categorySlugMode]
    return all.filter(p => !name || p.category === name)
  }, [productList, mode, categorySlugMode])

  const banner = banners[categorySlugMode] ?? banners.men

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], [banner.eyebrow, `/shop/${categorySlugMode}/`]]} />
      <div className={`mb-10 overflow-hidden rounded-2xl ${isSaleMode ? 'bg-sale text-white' : 'bg-forest text-cream'}`}>
        <div className="px-6 py-12 sm:px-12 sm:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/70">{banner.eyebrow}</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">{banner.title}</h1>
          <p className="mt-3 max-w-xl text-sm text-cream/80 sm:text-base">{banner.desc}</p>
        </div>
      </div>
      <SectionHeading eyebrow={isSaleMode ? 'Discount' : 'Collection'} title={isSaleMode ? 'Items on sale' : 'All styles'} desc="Filtered from the full Kapra Corner catalogue." />
      {products.length === 0 ? (
        <p className="py-20 text-center text-sm text-slate-500">No products in this collection yet.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </ShopSection>
  )
}
