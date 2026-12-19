import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { shopSeed } from '../src/data/shop/data'

const dir = join(process.cwd(), 'public', 'shop', 'db')
await mkdir(dir, { recursive: true })

const collections = ['products', 'categories', 'orders', 'customers', 'marquee', 'promotions', 'faqs', 'policies', 'reviews', 'subscribers'] as const
for (const c of collections) {
  await writeFile(join(dir, `${c}.json`), JSON.stringify((shopSeed as Record<string, unknown>)[c], null, 2))
}
await writeFile(join(dir, 'settings.json'), JSON.stringify([shopSeed.settings], null, 2))
await writeFile(join(dir, 'homepage.json'), JSON.stringify([shopSeed.homepage], null, 2))
console.log('wrote db files:', [...collections, 'settings', 'homepage'].join(', '))
