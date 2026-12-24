import { chromium } from 'playwright'

const base = 'http://localhost:4173'

;(async () => {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const log = (...args) => console.log('[TEST]', ...args)

  for (const slug of ['forest-heritage-shirt', 'e2e-test-product', 'charcoal-oversized-tee']) {
    await page.goto(`${base}/shop/products/${slug}/`, { waitUntil: 'networkidle', timeout: 30000 })
    await page.waitForTimeout(2000)
    const title = await page.title()
    const h1 = (await page.locator('h1').count()) > 0 ? await page.locator('h1').first().textContent() : null
    const imgs = await page.locator('img').count()
    const unable = await page.locator('text=Unable to load product').count()
    log(`${slug}: title="${title}" h1="${h1}" imgs=${imgs} unable=${unable}`)
  }

  await browser.close()
  console.log('DONE')
})()
