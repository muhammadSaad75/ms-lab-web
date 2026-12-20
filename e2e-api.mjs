import { chromium } from 'playwright'

const base = 'http://localhost:4173'
const slug = 'persist-test-product'

;(async () => {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const log = (...args) => console.log('[TEST]', ...args)

  const apiCalls = []
  page.on('request', req => {
    if (req.url().includes('/api/shop/')) apiCalls.push(`REQ ${req.method()} ${req.url()}`)
  })
  page.on('response', res => {
    if (res.url().includes('/api/shop/')) apiCalls.push(`RES ${res.status()} ${res.url()}`)
  })

  await page.goto(`${base}/shop/products/${slug}/`, { waitUntil: 'networkidle', timeout: 30000 })
  await page.waitForTimeout(3000)

  log('URL:', page.url())
  log('h1:', (await page.locator('h1').first().count()) > 0 ? await page.locator('h1').first().textContent() : 'NO H1')
  log('\n--- API CALLS ---')
  apiCalls.forEach(c => log(c))

  // Directly fetch the API from page context to see what the browser sees
  const apiData = await page.evaluate(async () => {
    const r = await fetch('/api/shop/products?limit=1000', { cache: 'no-store' })
    const j = await r.json()
    return { status: r.status, count: j.data?.length, hasPersist: !!j.data?.find(p => p.slug === 'persist-test-product') }
  })
  log('Page-context API fetch:', JSON.stringify(apiData))

  await browser.close()
  console.log('DONE')
})()
