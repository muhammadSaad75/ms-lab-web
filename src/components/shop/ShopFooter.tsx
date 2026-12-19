// Kapra Corner — storefront footer.
import { Link } from 'react-router-dom'
import { AtSign, MapPin, Phone } from 'lucide-react'
import Logo from './Logo'
import type { Category, Settings } from '../../data/shop/types'

export default function ShopFooter({ categories, settings }: { categories: Category[]; settings: Settings }) {
  const links = [
    ['Home', '/shop/'], ['All Products', '/shop/products/'], ['New Arrivals', '/shop/new-arrivals/'],
    ['Best Sellers', '/shop/best-sellers/'], ['Sale', '/shop/sale/'],
    ...categories.filter(c => c.status === 'active').map(c => [c.name, `/shop/${c.slug}/`]),
    ['About Us', '/shop/about/'], ['Contact Us', '/shop/contact/'], ['FAQs', '/shop/faqs/'],
    ['Shipping Policy', '/shop/shipping-policy/'], ['Return and Refund Policy', '/shop/return-refund-policy/'],
    ['Privacy Policy', '/shop/privacy-policy/'], ['Terms and Conditions', '/shop/terms-conditions/'],
  ]
  return (
    <footer className="mt-auto bg-forest text-cream">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm text-cream/75">{settings.tagline}. Premium clothing for men, women and kids, delivered across Pakistan.</p>
          </div>
          <nav aria-label="Shop">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/60">Shop</p>
            <ul className="mt-4 space-y-2 text-sm">
              {links.slice(0, 9).map(([label, to]) => <li key={to}><Link to={to} className="text-cream/80 transition hover:text-white">{label}</Link></li>)}
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/60">Policies</p>
            <ul className="mt-4 space-y-2 text-sm">
              {links.slice(9).map(([label, to]) => <li key={to}><Link to={to} className="text-cream/80 transition hover:text-white">{label}</Link></li>)}
            </ul>
          </nav>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/60">Contact</p>
            <ul className="mt-4 space-y-3 text-sm text-cream/80">
              <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" aria-hidden />{settings.phone}</li>
              <li className="flex gap-2"><AtSign className="h-4 w-4 shrink-0" aria-hidden />{settings.email}</li>
              <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" aria-hidden />Pakistan — Cash on Delivery available</li>
            </ul>
            <a href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-sale px-5 text-sm font-semibold text-white transition hover:bg-charcoal">
              WhatsApp us
            </a>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-cream/20 pt-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.siteName}. {settings.tagline}</p>
          <p>Shop by Kapra Corner · Independent storefront</p>
        </div>
      </div>
    </footer>
  )
}
