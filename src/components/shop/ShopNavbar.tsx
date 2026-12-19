// Kapra Corner — storefront navigation.
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useCart } from './cart-store'
import Logo from './Logo'
import type { Category } from '../../data/shop/types'

const primaryNav = [
  { label: 'New Arrivals', to: '/shop/new-arrivals/' },
  { label: 'Best Sellers', to: '/shop/best-sellers/' },
  { label: 'Sale', to: '/shop/sale/' },
]

interface ShopNavbarProps {
  categories: Category[]
}

export default function ShopNavbar({ categories }: ShopNavbarProps) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { count } = useCart()
  const { pathname } = useLocation()
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 12)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  const nav = [
    { label: 'All Products', to: '/shop/products/' },
    { label: "Men", to: '/shop/men/' },
    { label: "Women", to: '/shop/women/' },
    { label: "Kids", to: '/shop/kids/' },
    ...primaryNav,
  ]

  return (
    <header className={`sticky top-0 z-50 border-b transition-colors ${scrolled || open ? 'border-[#D8D2C4] bg-cream/95 backdrop-blur-xl' : 'border-transparent bg-cream'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/shop/" aria-label="Kapra Corner home" className="shrink-0"><Logo /></Link>
        <nav aria-label="Shop" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? 'bg-forest text-cream' : 'text-charcoal hover:bg-forest/10'}`}>
              {item.label}
            </NavLink>
          ))}
          {categories.slice(0, 2).map((c) => (
            <NavLink key={c.slug} to={`/shop/${c.slug}/`} className={({ isActive }) => `rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? 'bg-forest text-cream' : 'text-charcoal hover:bg-forest/10'}`}>
              {c.name}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/shop/cart/" className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#D8D2C4] text-charcoal transition hover:border-forest" aria-label={`Cart, ${count} items`}>
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-sale px-1 text-xs font-bold text-white">{count}</span>}
          </Link>
          <Link to="/shop/admin/" className="hidden rounded-full px-4 py-2 text-sm font-medium text-forest transition hover:bg-forest/10 lg:block">Admin</Link>
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(o => !o)} className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 lg:hidden">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav key="mobile" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden border-t border-[#D8D2C4] lg:hidden">
            <ul className="space-y-1 px-4 py-4">
              {nav.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.to === '/shop/'} className={({ isActive }) => `block rounded-xl px-4 py-3 text-base ${isActive ? 'bg-forest text-cream' : 'text-charcoal'}`}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li><NavLink to="/shop/admin/" className="block rounded-xl px-4 py-3 text-base text-charcoal">Admin dashboard</NavLink></li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
