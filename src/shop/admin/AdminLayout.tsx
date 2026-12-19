// Kapra Corner — Admin dashboard shell (sidebar navigation + guard).
import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, Package, Tags, Warehouse, ShoppingBag, Users, BadgePercent, Type, Home, Search, FileText, Settings, Upload, LogOut, Menu, X } from 'lucide-react'
import { adminLogout, isAdminAuthenticated } from './admin-auth'
import Logo from '../../components/shop/Logo'

const nav = [
  { to: '/shop/admin/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/shop/admin/products', label: 'Products', icon: Package },
  { to: '/shop/admin/categories', label: 'Categories', icon: Tags },
  { to: '/shop/admin/inventory', label: 'Inventory', icon: Warehouse },
  { to: '/shop/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/shop/admin/customers', label: 'Customers', icon: Users },
  { to: '/shop/admin/promotions', label: 'Promotions', icon: BadgePercent },
  { to: '/shop/admin/marquee', label: 'Marquee', icon: Type },
  { to: '/shop/admin/homepage', label: 'Homepage Content', icon: Home },
  { to: '/shop/admin/seo', label: 'SEO Manager', icon: Search },
  { to: '/shop/admin/reports', label: 'Reports', icon: FileText },
  { to: '/shop/admin/import-export', label: 'Import / Export', icon: Upload },
  { to: '/shop/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setSidebarOpen(false), [pathname])
  useEffect(() => setReady(true), [])

  if (!ready) return null
  if (!isAdminAuthenticated()) return <Navigate to="/shop/admin/login/" replace />

  return (
    <div className="flex min-h-screen bg-[#EDEAE0] text-charcoal">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-forest p-4 text-cream transition-transform lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between">
          <Link to="/shop/admin/" className="flex items-center gap-2"><Logo /></Link>
          <button type="button" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} className="lg:hidden"><X className="h-5 w-5" /></button>
        </div>
        <nav aria-label="Admin" className="mt-6 space-y-1">
          {nav.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-cream text-forest' : 'text-cream/80 hover:bg-cream/10'}`}>
              <item.icon className="h-4 w-4" aria-hidden />{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute inset-x-4 bottom-4">
          <button type="button" onClick={() => { adminLogout(); window.location.href = '/shop/admin/login/' }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-cream/30 px-4 py-2.5 text-sm text-cream/90 hover:bg-cream/10">
            <LogOut className="h-4 w-4" aria-hidden /> Log out
          </button>
        </div>
      </aside>
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#D8D2C4] bg-cream px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open sidebar" onClick={() => setSidebarOpen(true)} className="lg:hidden"><Menu className="h-5 w-5" /></button>
            <h1 className="text-lg font-semibold">Kapra Corner Admin</h1>
          </div>
          <Link to="/shop/" className="rounded-full border border-[#D8D2C4] px-4 py-2 text-sm hover:bg-forest hover:text-cream">View store</Link>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
