import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import { lazyWithRetry as P } from './lib/lazyWithRetry'
// Kapra Corner storefront (independent brand, /shop/)
const ShopLayout = P(() => import('./components/shop/ShopLayout'))
const ShopHome = P(() => import('./shop/pages/Home'))
const ShopProducts = P(() => import('./shop/pages/Products'))
const ShopProductDetail = P(() => import('./shop/pages/ProductDetail'))
const ShopCollection = P(() => import('./shop/pages/Collection'))
const ShopCart = P(() => import('./shop/pages/Cart'))
const ShopCheckout = P(() => import('./shop/pages/Checkout'))
const ShopOrderConfirmation = P(() => import('./shop/pages/OrderConfirmation'))
const ShopAbout = P(() => import('./shop/pages/About'))
const ShopContact = P(() => import('./shop/pages/Contact'))
const ShopFaqs = P(() => import('./shop/pages/Faqs'))
const ShopLegal = P(() => import('./shop/pages/Legal'))
const AdminLayout = P(() => import('./shop/admin/AdminLayout'))
const AdminLogin = P(() => import('./shop/admin/AdminLogin'))
const AdminOverview = P(() => import('./shop/admin/Overview'))
const AdminProducts = P(() => import('./shop/admin/Products'))
const AdminProductForm = P(() => import('./shop/admin/ProductForm'))
const AdminCategories = P(() => import('./shop/admin/Categories'))
const AdminInventory = P(() => import('./shop/admin/Inventory'))
const AdminOrders = P(() => import('./shop/admin/Orders'))
const AdminCustomers = P(() => import('./shop/admin/Customers'))
const AdminPromotions = P(() => import('./shop/admin/Promotions'))
const AdminMarquee = P(() => import('./shop/admin/Marquee'))
const AdminHomepage = P(() => import('./shop/admin/Homepage'))
const AdminSeo = P(() => import('./shop/admin/Seo'))
const AdminReports = P(() => import('./shop/admin/Reports'))
const AdminSettings = P(() => import('./shop/admin/Settings'))
const AdminImportExport = P(() => import('./shop/admin/ImportExport'))
const Home = P(() => import('./pages/Home'))
const Products = P(() => import('./pages/Products'))
const ProductDetail = P(() => import('./pages/ProductDetail'))
const Services = P(() => import('./pages/Services'))
const ServiceDetail = P(() => import('./pages/ServiceDetail'))
const Blog = P(() => import('./pages/Blog'))
const BlogPost = P(() => import('./pages/BlogPost'))
const About = P(() => import('./pages/About'))
const Contact = P(() => import('./pages/Contact'))
const Legal = P(() => import('./pages/Legal'))
const Privacy = P(() => import('./pages/Privacy'))
const AppPrivacy = P(() => import('./pages/AppPrivacy'))
const NotFound = P(() => import('./pages/NotFound'))
export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={<ServiceDetail />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="privacy/:slug" element={<AppPrivacy />} />
        <Route path="terms" element={<Legal kind="terms" />} />
        <Route path="shop/*" element={<ShopLayout />}>
          <Route index element={<ShopHome />} />
          <Route path="products" element={<ShopProducts />} />
          <Route path="products/:slug" element={<ShopProductDetail />} />
          <Route path="new-arrivals" element={<ShopCollection mode="new-arrivals" />} />
          <Route path="best-sellers" element={<ShopCollection mode="best-sellers" />} />
          <Route path="sale" element={<ShopCollection mode="sale" />} />
          <Route path=":categorySlug" element={<ShopCollection />} />
          <Route path="cart" element={<ShopCart />} />
          <Route path="checkout" element={<ShopCheckout />} />
          <Route path="order-confirmation/:orderId" element={<ShopOrderConfirmation />} />
          <Route path="about" element={<ShopAbout />} />
          <Route path="contact" element={<ShopContact />} />
          <Route path="faqs" element={<ShopFaqs />} />
          <Route path="shipping-policy" element={<ShopLegal kind="shipping" />} />
          <Route path="return-refund-policy" element={<ShopLegal kind="returns" />} />
          <Route path="privacy-policy" element={<ShopLegal kind="privacy" />} />
          <Route path="terms-conditions" element={<ShopLegal kind="terms" />} />
          <Route path="admin/login" element={<AdminLogin />} />
          <Route path="admin/*" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="promotions" element={<AdminPromotions />} />
            <Route path="marquee" element={<AdminMarquee />} />
            <Route path="homepage" element={<AdminHomepage />} />
            <Route path="seo" element={<AdminSeo />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="import-export" element={<AdminImportExport />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
