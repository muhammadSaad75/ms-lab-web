import { site } from './siteConfig'
import { products } from '../data/products'
import { services } from '../data/services'
import { posts } from '../data/posts'
import { privacyAppBySlug, privacyApps, privacyLastUpdated } from '../data/privacy'
import { shopSeed } from '../data/shop/data'

const shopProducts = shopSeed.products as { slug: string; name: string; description: string; status: string; originalPrice: number; salePrice: number | null; stock: number; category: string; subcategory: string | null; imageAlt?: string | null }[]

// Single source of truth for per-page SEO. Used by the client (useSeo) and by the build-time prerender.
// URLs use a trailing slash because each page is emitted as <path>/index.html, which static hosts serve
// at "/path/" (and 301 "/path" to it).
// `published`/`modified` (YYYY-MM-DD) become article meta tags; `modified` is also the sitemap lastmod.
export type Meta = { path: string | null; title: string; description: string; noindex?: boolean; type?: 'website' | 'article'; crumb?: string; jsonLd?: object[]; published?: string; modified?: string }

const pages: Record<string, Omit<Meta, 'path'>> = {
  '/': { title: 'MS Labs — Mobile App, Web & Software Development', description: 'MS Labs builds software products and digital solutions that solve real-world problems — mobile apps, React Native, web applications, APIs and SDKs.' },
  '/products/': { crumb: 'Products', title: 'Products — Apps & Digital Products by MS Labs', description: 'Explore the mobile apps and digital products built and published by MS Labs to solve real-world problems.' },
  '/services/': { crumb: 'Services', title: 'Software Development Services — MS Labs', description: 'Mobile app, React Native, web application, backend & API, SDK development, performance optimization and maintenance services from MS Labs.' },
  '/blog/': { crumb: 'Blog', title: 'Blog — App Development Guides & Insights | MS Labs', description: 'Practical articles on mobile app development, React Native, web apps, APIs and performance from the MS Labs team.' },
  '/about/': { crumb: 'About', title: 'About MS Labs — Product-First Technology Company', description: 'MS Labs is a product-first technology company building mobile apps, digital products and dependable software for real-world problems.' },
  '/contact/': { crumb: 'Contact', title: 'Contact MS Labs — Start Your Software Project', description: `Talk to MS Labs about your mobile app, web or backend project. WhatsApp or call ${site.phone}, or email ${site.email}.` },
  '/privacy/': { crumb: 'Privacy Policy', title: 'Privacy Policy — MS Labs', description: 'How MS Labs handles your information across this website and our apps, with a dedicated privacy disclosure for each app.', modified: privacyLastUpdated },
  '/terms/': { crumb: 'Terms of Service', title: 'Terms of Service — MS Labs', description: 'Terms that apply to using the MS Labs website and engaging MS Labs for software projects.' },
}

const notFound: Meta = { path: null, title: 'Page not found — MS Labs', description: 'The page you are looking for does not exist.', noindex: true }

const abs = (path: string) => site.url + path

// Kapra Corner (independent storefront) SEO — shop JSON-LD uses the Kapra Corner organization,
// never the parent MS Labs brand.
const shopOrg = {
  '@type': 'Organization', '@id': `${site.url}/shop/#org`, name: 'Kapra Corner',
  url: `${site.url}/shop/`, logo: abs('/shop/images/swatch-forest.svg'), image: abs('/shop/images/swatch-forest.svg'),
  slogan: 'YOUR STYLE. YOUR STORY.', email: site.email, telephone: site.phone,
}
const shopWebsite = { '@type': 'WebSite', '@id': `${site.url}/shop/#website`, name: 'Kapra Corner', url: `${site.url}/shop/`, publisher: { '@id': `${site.url}/shop/#org` }, inLanguage: 'en' }

const SHOP_COLLECTIONS: Record<string, { eyebrow: string; title: string; description: string }> = {
  men: { eyebrow: "Men's Collection", title: "Men's Collection — Kapra Corner", description: "Premium men's clothing online in Pakistan: heritage shirts, tees and blazers. Cash on Delivery available." },
  women: { eyebrow: "Women's Collection", title: "Women's Collection — Kapra Corner", description: "Women's clothing online in Pakistan: linen kameez, tunics, kurtis and shawls. Cash on Delivery available." },
  kids: { eyebrow: 'Kids Collection', title: 'Kids Collection — Kapra Corner', description: "Kids clothing online in Pakistan: denim jackets, hoodies, shirts and tees. Cash on Delivery available." },
  'new-arrivals': { eyebrow: 'New Arrivals', title: 'New Arrivals — Kapra Corner', description: "The latest Kapra Corner additions — new clothing for men, women and kids. Cash on Delivery available." },
  'best-sellers': { eyebrow: 'Best Sellers', title: 'Best Sellers — Kapra Corner', description: "Customers' favourite Kapra Corner styles — best-selling clothing for men, women and kids." },
  sale: { eyebrow: 'Sale & Discounts', title: 'Sale & Discounts — Kapra Corner', description: 'Selected Kapra Corner products at special discounts. While stocks last.' },
}

const shopNoindex = (path: string): Meta => ({ path, title: 'Admin — Kapra Corner', description: 'Kapra Corner admin dashboard.', noindex: true })

function shopMeta(path: string): Meta {
  if (path === '/shop/') {
    return {
      path, title: 'Kapra Corner — Your Style. Your Story.', description: 'Premium clothing for men, women and kids in Pakistan. Shop new arrivals, bestsellers and sale — Cash on Delivery available.',
      jsonLd: [shopOrg, shopWebsite, breadcrumbs([['Home', '/shop/']])],
    }
  }
  if (path === '/shop/products/') {
    return {
      path, title: 'All Products — Kapra Corner', description: 'Browse all Kapra Corner clothing — men, women and kids. Shop with Cash on Delivery across Pakistan.',
      jsonLd: [shopOrg, breadcrumbs([['Home', '/shop/'], ['All Products', '/shop/products/']])],
    }
  }
  const pm = path.match(/^\/shop\/products\/([^/]+)\/$/)
  if (pm) {
    const p = shopProducts.find(x => x.slug === pm[1])
    if (!p) return notFound
    const live = p.status === 'active'
    const sale = p.salePrice != null && p.salePrice < p.originalPrice
    const discount = sale ? Math.round(((p.originalPrice - (p.salePrice as number)) / p.originalPrice) * 100) : 0
    return {
      path, type: 'website',
      title: `${p.name} — Kapra Corner`,
      description: `${p.description.slice(0, 150)}${sale ? ` Now Rs. ${p.salePrice} (was Rs. ${p.originalPrice}, ${discount}% off).` : ''}`,
      noindex: !live,
      jsonLd: [
        breadcrumbs([['Home', '/shop/'], ['All Products', '/shop/products/'], [p.name, path]]),
        ...(live ? [{
          '@type': 'Product', name: p.name, description: p.description, url: abs(path),
          image: abs(`/shop/images/${p.slug}.svg`),
          brand: { '@type': 'Brand', name: 'Kapra Corner' },
          offers: {
            '@type': 'Offer', url: abs(path), priceCurrency: 'PKR',
            price: String(p.salePrice ?? p.originalPrice),
            priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'PKR', price: String(p.salePrice ?? p.originalPrice) },
            availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            ...(sale ? { listPrice: String(p.originalPrice), priceValidUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10) } : {}),
          },
        }] : []),
      ],
    }
  }
  if (path === '/shop/cart/' || path === '/shop/checkout/' || path.startsWith('/shop/order-confirmation/')) return shopNoindex(path)
  if (path.startsWith('/shop/admin/')) return shopNoindex(path)
  if (path === '/shop/about/') return { path, title: 'About Us — Kapra Corner', description: 'About Kapra Corner: premium clothing for men, women and kids, your style your story.', jsonLd: [shopOrg, breadcrumbs([['Home', '/shop/'], ['About Us', '/shop/about/']])] }
  if (path === '/shop/contact/') return { path, title: 'Contact Us — Kapra Corner', description: 'Contact Kapra Corner for orders, sizing or delivery help. Phone, email and WhatsApp available.', jsonLd: [shopOrg, breadcrumbs([['Home', '/shop/'], ['Contact Us', '/shop/contact/']])] }
  if (path === '/shop/faqs/') return { path, title: 'FAQs — Kapra Corner', description: "FAQs about Kapra Corner shopping, delivery, sizes and returns — Cash on Delivery, exchanges and more.", jsonLd: [shopOrg, breadcrumbs([['Home', '/shop/'], ['FAQs', '/shop/faqs/']])] }
  const legal = path.match(/^\/shop\/(shipping-policy|return-refund-policy|privacy-policy|terms-conditions)\/$/)
  if (legal) {
    const names: Record<string, string> = { 'shipping-policy': 'Shipping Policy', 'return-refund-policy': 'Return and Refund Policy', 'privacy-policy': 'Privacy Policy', 'terms-conditions': 'Terms and Conditions' }
    return { path, title: `${names[legal[1]]} — Kapra Corner`, description: `${names[legal[1]]} for Kapra Corner orders and deliveries in Pakistan.`, jsonLd: [shopOrg, breadcrumbs([['Home', '/shop/'], [names[legal[1]], path]])] }
  }
  const cm = path.match(/^\/shop\/([a-z0-9-]+)\/$/)
  if (cm && SHOP_COLLECTIONS[cm[1]]) {
    const c = SHOP_COLLECTIONS[cm[1]]
    return { path, title: c.title, description: c.description, jsonLd: [shopOrg, breadcrumbs([['Home', '/shop/'], [c.eyebrow, path]])] }
  }
  return notFound
}

const organization = {
  '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: `${site.url}/`, logo: abs('/favicon.svg'), image: abs('/og.png'),
  slogan: site.tagline, email: site.email, telephone: site.phone,
  contactPoint: { '@type': 'ContactPoint', telephone: site.phone, email: site.email, contactType: 'sales', availableLanguage: ['English', 'Urdu'] },
  ...(Object.keys(site.social).length ? { sameAs: Object.values(site.social) } : {}),
}
const website = { '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, url: `${site.url}/`, publisher: { '@id': `${site.url}/#org` }, inLanguage: 'en' }

const breadcrumbs = (trail: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
})

// Normalizes "/products", "/products/" and "" to the canonical "/products/" form.
export const canonicalPath = (pathname: string) => (pathname.replace(/\/+$/, '') + '/')

export function metaFor(pathname: string): Meta {
  const path = canonicalPath(pathname)
  const page = pages[path]
  if (page) {
    const ld: object[] = path === '/' ? [organization, website] : [breadcrumbs([[page.crumb!, path]])]
    return { ...page, path, jsonLd: ld, ...(path === '/blog/' && posts[0] ? { modified: posts[0].updated ?? posts[0].date } : {}) }
  }
  if (path.startsWith('/shop/')) return shopMeta(path)
  const [, section, slug] = path.match(/^\/(products|services|blog|privacy)\/([^/]+)\/$/) ?? []
  if (section === 'services') return serviceMeta(path, slug)
  if (section === 'blog') return postMeta(path, slug)
  if (section === 'products') return productMeta(path, slug)
  if (section === 'privacy') return appPrivacyMeta(path, slug)
  return notFound
}

function appPrivacyMeta(path: string, slug: string): Meta {
  const a = privacyAppBySlug(slug)
  if (!a) return notFound
  const description = `${a.name} by MS Labs: what the app collects, what stays on your device, what is sent to third-party services, advertising and analytics, retention, and how to delete your data.`
  return {
    path, title: `${a.name} Privacy Policy — MS Labs`, description, modified: privacyLastUpdated,
    jsonLd: [
      breadcrumbs([['Privacy Policy', '/privacy/'], [`${a.name} Privacy`, path]]),
      { '@type': 'WebPage', name: `${a.name} Privacy Policy`, description, url: abs(path), inLanguage: 'en', dateModified: privacyLastUpdated, publisher: { '@id': `${site.url}/#org` }, isPartOf: { '@id': `${site.url}/#website` } },
    ],
  }
}

function serviceMeta(path: string, slug: string): Meta {
  const s = services.find(x => x.slug === slug)
  if (!s) return notFound
  return {
    path, title: `${s.title} Services — MS Labs`, description: s.summary,
    jsonLd: [
      breadcrumbs([['Services', '/services/'], [s.title, path]]),
      { '@type': 'Service', name: s.title, serviceType: s.title, description: s.summary, url: abs(path), provider: { '@id': `${site.url}/#org` } },
      { '@type': 'FAQPage', mainEntity: s.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  }
}

function postMeta(path: string, slug: string): Meta {
  const p = posts.find(x => x.slug === slug)
  if (!p) return notFound
  const modified = p.updated ?? p.date
  return {
    path, type: 'article', title: `${p.title} | MS Labs Blog`, description: p.description, published: p.date, modified,
    jsonLd: [
      breadcrumbs([['Blog', '/blog/'], [p.title, path]]),
      {
        '@type': 'BlogPosting', headline: p.title, description: p.description, url: abs(path), mainEntityOfPage: abs(path),
        datePublished: p.date, dateModified: modified, image: abs('/og.png'), inLanguage: 'en',
        author: { '@id': `${site.url}/#org` }, publisher: { '@id': `${site.url}/#org` },
      },
    ],
  }
}

function productMeta(path: string, slug: string): Meta {
  const p = products.find(x => x.slug === slug)
  if (!p) return notFound
  const live = p.status === 'live'
  return {
    path, type: 'article',
    title: `${p.name} — ${p.category} by MS Labs`,
    description: p.description,
    // Placeholder / unreleased products stay out of the index until they have real content
    noindex: !live,
    jsonLd: [
      breadcrumbs([['Products', '/products/'], [p.name, path]]),
      ...(live ? [{
        '@type': 'SoftwareApplication', name: p.name, description: p.long ?? p.description, url: abs(path),
        applicationCategory: p.category === 'Mobile App' ? 'MobileApplication' : 'BusinessApplication',
        operatingSystem: p.platforms.join(', '), publisher: { '@id': `${site.url}/#org` },
        ...(p.screenshot ? { screenshot: abs(p.screenshot) } : {}),
        ...(p.appStore || p.playStore ? { downloadUrl: p.playStore ?? p.appStore } : {}),
      }] : []),
    ],
  }
}

// Every URL that gets a prerendered HTML file; indexable ones also go in the sitemap.
export const routes = [
  ...Object.keys(pages),
  ...products.map(p => `/products/${p.slug}/`),
  ...services.map(s => `/services/${s.slug}/`),
  ...posts.map(p => `/blog/${p.slug}/`),
  ...privacyApps.map(a => `/privacy/${a.slug}/`),
  '/shop/',
  '/shop/products/',
  ...shopProducts.map(p => `/shop/products/${p.slug}/`),
  '/shop/men/', '/shop/women/', '/shop/kids/',
  '/shop/new-arrivals/', '/shop/best-sellers/', '/shop/sale/',
  '/shop/about/', '/shop/contact/', '/shop/faqs/',
  '/shop/shipping-policy/', '/shop/return-refund-policy/', '/shop/privacy-policy/', '/shop/terms-conditions/',
  '/shop/cart/', '/shop/checkout/', '/shop/admin/', '/shop/admin/login/',
]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Per-page head tags. Each carries data-seo so the client can swap them on navigation.
export function headTags(m: Meta) {
  const url = m.path ? abs(m.path) : null
  const t = esc(m.title), d = esc(m.description)
  const tags = [
    `<title data-seo>${t}</title>`,
    `<meta data-seo name="description" content="${d}" />`,
    `<meta data-seo name="robots" content="${m.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}" />`,
    url && `<link data-seo rel="canonical" href="${url}" />`,
    `<meta data-seo property="og:type" content="${m.type ?? 'website'}" />`,
    `<meta data-seo property="og:title" content="${t}" />`,
    `<meta data-seo property="og:description" content="${d}" />`,
    url && `<meta data-seo property="og:url" content="${url}" />`,
    m.published && `<meta data-seo property="article:published_time" content="${m.published}" />`,
    m.modified && m.type === 'article' && `<meta data-seo property="article:modified_time" content="${m.modified}" />`,
    `<meta data-seo name="twitter:title" content="${t}" />`,
    `<meta data-seo name="twitter:description" content="${d}" />`,
    m.jsonLd?.length && `<script data-seo type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': m.jsonLd }).replace(/</g, '\\u003c')}</script>`,
  ]
  return tags.filter(Boolean).join('\n')
}
