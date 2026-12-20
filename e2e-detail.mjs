import { chromium } from 'playwright'

const base = 'http://localhost:4173'
const slug = 'persist-test-product'

;(async () => {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const logs = []
  page.on('console', msg => logs.push(`[PAGE ${msg.type()}] ${msg.text()}`))
  page.on('pageerror', err => logs.push('[PAGE ERROR] ' + err.message))
  const log = (...args) => console.log('[TEST]', ...args)

  // Go directly to the detail page (simulates clicking the product)
  await page.goto(`${base}/shop/products/${slug}/`, { waitUntil: 'networkidle', timeout: 30000 })
  await page.waitForTimeout(3000)

  log('Detail URL:', page.url())
  log('Title:', await page.title())
  const h1 = page.locator('h1').first()
  log('Detail h1:', (await h1.count()) > 0 ? await h1.textContent() : 'NO H1')

  const unable = await page.locator('text=Unable to load product, text=Page not found, text=Not Found').count()
  log('Error/notfound elements:', unable)

  const loading = await page.locator('text=Loading…').count()
  log('Loading skeleton present:', loading > 0)

  const imgs = page.locator('img')
  log('Images on detail page:', await imgs.count())
  for (let i = 0; i < Math.min(await imgs.count(), 4); i++) {
    const src = await imgs.nth(i).getAttribute('src')
    const alt = await imgs.nth(i).getAttribute('alt')
    const nat = await imgs.nth(i).evaluate(el => el.naturalWidth)
    const comp = await imgs.nth(i).evaluate(el => el.complete)
    log(`  img${i}:`, src ? (src.length > 50 ? src.slice(0, 47) + '...' : src) : 'null', '| alt:', alt, '| natW:', nat, '| complete:', comp)
  }

  // Also test an EXISTING product for comparison
  log('\n--- Comparing existing product forest-heritage-shirt ---')
  await page.goto(`${base}/shop/products/forest-heritage-shirt/`, { waitUntil: 'networkidle', timeout: 30000 })
  await page.waitForTimeout(1500)
  const h2 = page.locator('h1').first()
  log('Existing detail h1:', (await h2.count()) > 0 ? await h2.textContent() : 'NO H1')
  const eimg = page.locator('img').first()
  const esrc = await eimg.getAttribute('src')
  const enat = await eimg.evaluate(el => el.naturalWidth)
  log('Existing image src:', esrc ? (esrc.length > 50 ? esrc.slice(0, 47) + '...' : esrc) : 'null', '| natW:', enat)

  console.log('--- PAGE CONSOLE LOGS (last 25) ---')
  logs.slice(-25).forEach(l => console.log(l))
  await browser.close()
  console.log('DONE')
})()
