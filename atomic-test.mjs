import fs from 'node:fs/promises'

const DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const payload = {
  sku: 'KC-E2E-001',
  name: 'E2E Test Product',
  slug: 'e2e-test-product',
  description: 'An e2e test product.',
  shortDescription: 'e2e test short desc.',
  images: [DATA_URL],
  mainImage: DATA_URL,
  category: "Men's Collection",
  subcategory: 'Tees',
  brand: 'Kapra Corner',
  originalPrice: 2500,
  salePrice: null,
  sizes: ['M', 'L'],
  colours: ['Forest Green'],
  stock: 10,
  status: 'active',
  featured: false,
  newArrival: false,
  seoTitle: null,
  seoDescription: null,
  imageAlt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

const res = await fetch('http://localhost:4173/api/shop/products', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
})
console.log('POST status:', res.status, await res.text())

// Verify file + API immediately
const raw = await fs.readFile('public/shop/db/products.json', 'utf8')
const d = JSON.parse(raw)
console.log('products.json count:', d.length, '| e2e present:', !!d.find(p => p.slug === 'e2e-test-product'))

const api = await fetch('http://localhost:4173/api/shop/products?limit=1000')
const j = await api.json()
console.log('API count:', j.data?.length, '| e2e present:', !!j.data?.find(p => p.slug === 'e2e-test-product'))
