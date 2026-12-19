// Kapra Corner — storefront shell: cart provider, marquee, navbar, footer.
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Marquee from './Marquee'
import ShopNavbar from './ShopNavbar'
import ShopFooter from './ShopFooter'
import { CartProvider } from './cart-store'
import { useShopCollection } from '../../shop/useShopCollection'
import type { Category, Settings, MarqueeMessage } from '../../data/shop/types'

export default function ShopLayout() {
  const { data: categories } = useShopCollection<Category>('categories', { limit: 100 })
  const { data: marquee } = useShopCollection<MarqueeMessage>('marquee', { limit: 100 })
  const { data: settingsList } = useShopCollection<Settings>('settings')
  const settings = settingsList[0] ?? null

  const activeMarquee = marquee
  return (
    <CartProvider>
      <div className="shop flex min-h-screen flex-col">
        <Marquee messages={activeMarquee} />
        <ShopNavbar categories={categories} />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <ShopFooter categories={categories} settings={settings ?? { id: '', siteName: 'Kapra Corner', tagline: "YOUR STYLE. YOUR STORY.", currency: 'PKR', deliveryCharge: 150, freeDeliveryThreshold: 3000, whatsappNumber: '+923497473897', email: 'hello@mslabs.online', phone: '+92 349 7473897', address: '', lowStockThreshold: 10 }} />
      </div>
    </CartProvider>
  )
}
