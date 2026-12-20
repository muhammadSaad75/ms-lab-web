import { chromium } from 'playwright'

const base = 'http://localhost:4173'
const slug = 'e2e-test-product'

;(async () => {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const log = (...args) => console.log('[TEST]', ...args)

  await page.goto(`${base}/shop/products/${slug}/`, { waitUntil: 'networkidle', timeout: 30000 })
  await page.waitForTimeout(3000)

  log('URL:', page.url())
  log('Title:', await page.title())
  log('h1:', (await page.locator('h1').first().count()) > 0 ? await page.locator('h1').first().textContent() : 'NO H1')

  const imgs = page.locator('img')
  log('Images:', await imgs.count())
  for (let i = 0; i < Math.min(await imgs.count(), 4); i++) {
    const src = await imgs.nth(i).getAttribute('src')
    const nat = await imgs.nth(i).evaluate(el => el.naturalWidth)
    log(`  img${i}:`, src ? (src.length > 50 ? src.slice(0, 47) + '...' : src) : 'null', '| natW:', nat)
  }

  // Also test the LISTING page to see if the new product + image shows
  await page.goto(`${base}/shop/products/`, { waitUntil: 'networkidle', timeout: 30000 })
  await page.waitForTimeout(3000)
  log('\n--- LISTING ---')
  const newLink = page.locator(`a[href*="/shop/products/${slug}"]`)
  log('New product link present:', await newLink.count() > 0)
  if ((await newLink.count()) > 0) {
    const card = newLink.first().locator('..').locator('..')
    const img = card.locator('img').first()
    const src = await img.getAttribute('src')
    const nat = await img.evaluate(el => el.naturalWidth)
    log('New product card image:', src ? (src.length > 50 ? src.slice(0, 47) + '...' : src) : 'null', '| natW:', nat)
  }

  await browser.close()
  console.log('DONE')
})()
