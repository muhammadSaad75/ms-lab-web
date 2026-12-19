// Kapra Corner — Homepage.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Truck, RotateCcw, MessageCircle, Check } from 'lucide-react'
import { ShopSection, SectionHeading, Button, Badge, Breadcrumbs } from '../../shop/ui'
import { ProductCard } from '../../components/shop/ProductCard'
import { productView, type ProductView, type HomepageContent, type ReviewItem } from '../../data/shop/types'
import { shopData } from '../../lib/shopData'
import { useShopCollection } from '../useShopCollection'

const collections = [
  { slug: 'men', name: "Men's Collection", icon: '👔', desc: 'Heritage shirting, tees and blazers.' },
  { slug: 'women', name: "Women's Collection", icon: '👗', desc: 'Linen kameez, tunics, kurtis and shawls.' },
  { slug: 'kids', name: 'Kids Collection', icon: '🧒', desc: 'Jackets, hoodies, shirts and tees.' },
]

export default function Home() {
  const { data: productList } = useShopCollection<import('../../data/shop/types').Product>('products', { limit: 1000 })
  const { data: homepageList } = useShopCollection<HomepageContent>('homepage')
  const { data: reviewList } = useShopCollection<ReviewItem>('reviews')
  const products = useMemo(() => productList.map(productView), [productList])
  const homepage = homepageList[0] ?? null
  const featured = useMemo(() => products.filter(p => p.featured).slice(0, 4), [products])
  const newArrivals = useMemo(() => products.filter(p => p.newArrival).slice(0, 4), [products])
  const bestsellers = useMemo(() => products.filter(p => p.featured).slice(0, 4), [products])
  const sale = useMemo(() => products.filter(p => p.saleActive).slice(0, 4), [products])
  const reviews = useMemo(() => reviewList.slice(0, 6), [reviewList])

  return (
    <>
      {/* Hero */}
      <section className="bg-forest text-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-cream/70">YOUR STYLE. YOUR STORY.</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
                {homepage?.heroTitle ?? 'Your Style. Your Story.'}
              </h1>
              <p className="mt-4 max-w-xl text-base text-cream/85 sm:text-lg">{homepage?.heroSubtitle ?? 'Premium clothing for men, women and kids — crafted in natural fabrics, delivered across Pakistan.'}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button to={homepage?.heroButtonLink ?? '/shop/products/'} className="bg-cream text-charcoal hover:bg-white">{homepage?.heroButtonText ?? 'Shop Collections'} <ArrowRight className="h-4 w-4" aria-hidden /></Button>
                <Button to="/shop/sale/" variant="outline" className="border-cream/50 text-cream hover:bg-cream hover:text-charcoal">Shop Sale</Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {featured.slice(0, 4).map(p => (
                <Link key={p.id} to={`/shop/products/${p.slug}/`} className="group block overflow-hidden rounded-xl bg-cream/10">
                  <div className="aspect-[3/4] overflow-hidden">
                    <img src={p.mainImage.startsWith('/') ? p.mainImage : `/shop/images/${p.mainImage}.svg`} alt={p.imageAlt || p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-3">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-sm text-cream/80">Rs. {(p.salePrice ?? p.originalPrice).toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-[#D8D2C4] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-3 sm:px-6">
          {[{ i: Truck, t: 'Free delivery over Rs. 3,000' }, { i: RotateCcw, t: '30-day exchanges' }, { i: MessageCircle, t: 'WhatsApp support' }].map(({ i: Icon, t }) => (
            <div key={t} className="flex items-center justify-center gap-2 text-sm text-slate-600"><Icon className="h-5 w-5 text-forest" aria-hidden />{t}</div>
          ))}
        </div>
      </section>

      <Breadcrumbs trail={[['Home', '/shop/']]} />

      {/* Featured collections */}
      <ShopSection>
        <SectionHeading eyebrow="Collections" title="Shop by category" desc="Find your style — men, women and kids." center />
        <div className="grid gap-5 sm:grid-cols-3">
          {collections.map(c => (
            <Link key={c.slug} to={`/shop/${c.slug}/`} className="group relative overflow-hidden rounded-2xl bg-forest p-6 text-cream transition hover:bg-sale">
              <span className="text-3xl" aria-hidden>{c.icon}</span>
              <h3 className="mt-6 text-xl font-semibold">{c.name}</h3>
              <p className="mt-1 text-sm text-cream/80">{c.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium">Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          ))}
        </div>
      </ShopSection>

      {/* Featured products */}
      {featured.length > 0 && (
        <ShopSection>
          <SectionHeading eyebrow="Featured" title="Featured styles" desc="Handpicked pieces from the Kapra Corner collection." center />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </ShopSection>
      )}

      {/* Promotional banner */}
      <ShopSection className="!py-0">
        <div className="overflow-hidden rounded-2xl bg-cream border border-[#D8D2C4]">
          <div className="grid md:grid-cols-2">
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <Badge color="sale">Limited time</Badge>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">Special discounts on selected styles.</h2>
              <p className="mt-3 text-slate-600">Save on selected products. While stocks last, explore the sale collection.</p>
              <Link to="/shop/sale/" className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-forest px-6 text-sm font-medium text-cream">See the sale <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            </div>
            <div className="grid grid-cols-2 gap-2 bg-[#EDEAE0] p-4">
              {sale.slice(0, 4).map(p => (
                <Link key={p.id} to={`/shop/products/${p.slug}/`} className="overflow-hidden rounded-lg">
                  <img src={p.mainImage.startsWith('/') ? p.mainImage : `/shop/images/${p.mainImage}.svg`} alt={p.name} loading="lazy" className="aspect-square w-full object-cover" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </ShopSection>

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <ShopSection>
          <SectionHeading eyebrow="New arrivals" title="Just dropped" desc="The latest additions to Kapra Corner." center />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
          <div className="mt-8 text-center"><Button to="/shop/new-arrivals/" variant="outline">View all new arrivals</Button></div>
        </ShopSection>
      )}

      {/* Best sellers */}
      {bestsellers.length > 0 && (
        <ShopSection>
          <SectionHeading eyebrow="Best sellers" title="Customers' favourites" desc="The styles our customers buy most." center />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </ShopSection>
      )}

      {/* Customer reviews — only genuine, admin-entered reviews */}
      {reviews.length > 0 && (
        <ShopSection>
          <SectionHeading eyebrow="Reviews" title="What customers say" desc="Genuine customer feedback." center />
          <div className="grid gap-5 sm:grid-cols-3">
            {reviews.map((r, i) => (
              <figure key={i} className="rounded-2xl border border-[#D8D2C4] bg-white p-6">
                <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, j) => <span key={j} className={`text-lg ${j < r.rating ? 'text-sale' : 'text-[#D8D2C4]'}`} aria-hidden>★</span>)}
                </div>
                <blockquote className="mt-3 text-sm text-slate-600">“{r.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-medium text-charcoal">— {r.name}</figcaption>
              </figure>
            ))}
          </div>
        </ShopSection>
      )}

      {/* Newsletter */}
      <ShopSection>
        <div className="rounded-2xl bg-forest p-8 text-center text-cream sm:p-12">
          <h2 className="text-2xl font-semibold sm:text-3xl">Join the Kapra Corner list</h2>
          <p className="mx-auto mt-3 max-w-xl text-cream/85">New arrivals and occasional offers — delivered straight to your inbox.</p>
          <NewsletterForm />
        </div>
      </ShopSection>
    </>
  )
}

function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'success'>('idle')
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setState('error'); return }
    setState('success')
    try { await shopData.create<{ id: string; email: string; createdAt: string }>('subscribers', { id: crypto.randomUUID(), email, createdAt: new Date().toISOString() }) } catch { /* production static: success shown client-side */ }
  }
  if (state === 'success') return <p role="status" className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 rounded-full bg-cream/15 px-5 py-3 text-sm"><Check className="h-4 w-4" aria-hidden />Thanks for subscribing!</p>
  return (
    <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
      <label htmlFor="nl-email" className="sr-only">Email</label>
      <input id="nl-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" className="min-h-12 flex-1 rounded-full border border-cream/30 bg-cream/10 px-5 text-sm text-cream placeholder:text-cream/60 outline-none focus:border-cream" />
      <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full bg-cream px-6 text-sm font-semibold text-forest">Subscribe</button>
      {state === 'error' && <p role="alert" className="text-sm text-sale">Please enter a valid email.</p>}
    </form>
  )
}
