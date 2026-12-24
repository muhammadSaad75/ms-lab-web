import { chromium } from 'playwright'

const base = 'http://localhost:4173'
const slug = 'e2e-test-product'

;(async () => {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const log = (...args) => console.log('[TEST]', ...args)

  await page.goto(`${base}/shop/products/${slug}/`, { waitUntil: 'networkidle', timeout: 30000 })
  await page.waitForTimeout(3000)

  log('URL:', page.url(), '| Title:', await page.title())

  // What does the browser's own fetch see?
  const api = await page.evaluate(async (s) => {
    const r = await fetch('/api/shop/products?limit=1000', { cache: 'no-store' })
    const j = await r.json()
    return { status: r.status, count: j.data?.length, hasSlug: !!j.data?.find(p => p.slug === s) }
  }, slug)
  log('Browser API fetch:', JSON.stringify(api))

  // Check the rendered product detail state directly
  const detail = await page.evaluate(() => {
    const h1 = document.querySelector('h1')
    return { h1: h1 ? h1.textContent : null, imgs: document.querySelectorAll('img').length }
  })
  log('Rendered:', JSON.stringify(detail))

  await browser.close()
  console.log('DONE')
})()
