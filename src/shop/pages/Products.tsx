// Kapra Corner — All Products page (search, filters, sort, pagination).
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react'
import { ShopSection, SectionHeading, Breadcrumbs, EmptyState } from '../../shop/ui'
import { ProductCard } from '../../components/shop/ProductCard'
import { productView, type Product } from '../../data/shop/types'
import { useShopCollection } from '../useShopCollection'

export default function Products() {
  const { data: productList } = useShopCollection<Product>('products', { limit: 1000 })
  const products = useMemo(() => productList.map(productView), [productList])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('featured')
  const [page, setPage] = useState(1)
  const perPage = 9

  const categories = useMemo(() => {
    const set = new Set(products.map(p => p.category))
    return ['all', ...Array.from(set).sort()]
  }, [products])

  const filtered = useMemo(() => {
    let list = products
    if (category !== 'all') list = list.filter(p => p.category === category)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(p => (p.name + ' ' + p.description + ' ' + p.sku + ' ' + p.shortDescription).toLowerCase().includes(q))
    }
    switch (sort) {
      case 'price-asc': list = [...list].sort((a, b) => (a.salePrice ?? a.originalPrice) - (b.salePrice ?? b.originalPrice)); break
      case 'price-desc': list = [...list].sort((a, b) => (b.salePrice ?? b.originalPrice) - (a.salePrice ?? a.originalPrice)); break
      case 'new': list = [...list].sort((a, b) => Number(b.newArrival) - Number(a.newArrival)); break
      default: list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured))
    }
    return list
  }, [products, category, search, sort])

  const pageItems = filtered.slice((page - 1) * perPage, page * perPage)
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['All Products', '/shop/products/']]} />
      <SectionHeading page eyebrow="Catalogue" title="All Products" desc="Explore every piece in the Kapra Corner collection. Filter by category or search by name, style or SKU." />
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search products…"
            className="min-h-12 w-full rounded-full border border-[#D8D2C4] bg-white pl-11 pr-4 text-sm text-charcoal outline-none focus:border-forest"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" aria-hidden />
          <label className="sr-only" htmlFor="cat-filter">Category</label>
          <select id="cat-filter" value={category} onChange={e => { setCategory(e.target.value); setPage(1) }} className="min-h-11 rounded-full border border-[#D8D2C4] bg-white px-4 text-sm text-charcoal outline-none focus:border-forest">
            {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All categories' : c}</option>)}
          </select>
          <label className="sr-only" htmlFor="sort-filter">Sort</label>
          <select id="sort-filter" value={sort} onChange={e => setSort(e.target.value)} className="min-h-11 rounded-full border border-[#D8D2C4] bg-white px-4 text-sm text-charcoal outline-none focus:border-forest">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="new">New arrivals</option>
          </select>
        </div>
      </div>
      {pageItems.length === 0 ? (
        <EmptyState title="No products found" desc="Try a different search or category." />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((p, i) => <ProductCard key={p.id} product={productView(p)} index={i} />)}
          </div>
          {totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
              <button type="button" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="flex h-11 items-center gap-1 rounded-full border border-[#D8D2C4] bg-white px-4 text-sm disabled:opacity-40"><ChevronLeft className="h-4 w-4" aria-hidden />Previous</button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} type="button" onClick={() => setPage(i + 1)} aria-current={page === i + 1 ? 'page' : undefined} className={`h-11 w-11 rounded-full text-sm ${page === i + 1 ? 'bg-forest text-cream' : 'border border-[#D8D2C4] bg-white'}`}>{i + 1}</button>
              ))}
              <button type="button" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="flex h-11 items-center gap-1 rounded-full border border-[#D8D2C4] bg-white px-4 text-sm disabled:opacity-40">Next<ChevronRight className="h-4 w-4" aria-hidden /></button>
            </nav>
          )}
        </>
      )}
      <p className="mt-6 text-center text-xs text-slate-400">{filtered.length} product{filtered.length === 1 ? '' : 's'} shown</p>
    </ShopSection>
  )
}
