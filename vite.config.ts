import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { markdown } from './scripts/markdown'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile, mkdir } from 'node:fs/promises'

declare const process: { env: Record<string, string | undefined> }

// Base path comes from the deploy environment: the Pages workflow sets BASE_PATH to '/<repo>/' on
// github.io or '/' on a custom domain. Local dev and plain builds default to '/'.
export default defineConfig({ base: process.env.BASE_PATH || '/', plugins: [markdown(), react(), tailwindcss(), shopApi()] })

// Dev-only API that backs the Kapra Corner admin dashboard. Reads/writes JSON files under
// public/shop/db/ so admin changes persist during development and preview. On static
// hosting (GitHub Pages) there is no server, so production writes must be committed to
// the repo and redeployed.
function shopApi() {
  const root = dirname(fileURLToPath(import.meta.url))
  const dbDir = join(root, 'public', 'shop', 'db')

  return {
    name: 'shop-api',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        const url = req.url || ''
        if (!url.startsWith('/api/shop/')) return next()
        res.setHeader('content-type', 'application/json; charset=utf-8')

        const send = (status: number, body: unknown) => {
          res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify(body))
        }

        const collectBody = (): Promise<string> =>
          new Promise((resolve, reject) => {
            let chunks: Buffer[] = []
            req.on('data', (chunk: Buffer) => chunks.push(chunk))
            req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
            req.on('error', reject)
          })

        const match = url.match(/^\/api\/shop\/([^\/?]+)(\/([^\/?]+))?(\?.*)?$/)
        if (!match) return send(404, { error: 'Not found' })
        const [, collection, , id] = match

        const file = join(dbDir, `${collection}.json`)
        let data: unknown[] = []
        try {
          data = JSON.parse(await readFile(file, 'utf8'))
          if (!Array.isArray(data)) data = [data]
        } catch {
          data = []
        }

        const save = async (nextData: unknown[]) => {
          await mkdir(dbDir, { recursive: true })
          await writeFile(file, JSON.stringify(nextData, null, 2))
        }

        try {
          if (req.method === 'GET' && !id) {
            const params = new URLSearchParams(match[4]?.slice(1) ?? '')
            let items = data as Record<string, unknown>[]
            const search = params.get('search')
            if (search) {
              const q = search.toLowerCase()
              items = items.filter((row) => Object.values(row).some((v) => v != null && String(v).toLowerCase().includes(q)))
            }
            for (const key of ['category', 'subcategory', 'status']) {
              const v = params.get(key)
              if (v) items = items.filter((row) => String(row[key]) === v)
            }
            for (const key of ['featured', 'newArrival', 'onSale']) {
              const v = params.get(key)
              if (v === 'true') {
                if (key === 'onSale') {
                  items = items.filter((row) => row.salePrice != null && Number(row.salePrice) < Number(row.originalPrice))
                } else {
                  items = items.filter((row) => row[key] === true)
                }
              }
            }
            const sort = params.get('sort')
            if (sort) {
              const dir = sort.startsWith('-') ? -1 : 1
              const key = sort.replace(/^-/, '')
              items.sort((a, b) => {
                const av = a[key] as string | number
                const bv = b[key] as string | number
                if (av < bv) return -1 * dir
                if (av > bv) return 1 * dir
                return 0
              })
            }
            const total = items.length
            const page = Math.max(Number(params.get('page') || 1), 1)
            const limit = Math.max(Number(params.get('limit') || 50), 1)
            send(200, { data: items.slice((page - 1) * limit, page * limit), total, page, limit, totalPages: Math.ceil(total / limit) })
          } else if (req.method === 'GET' && id) {
            const item = (data as Record<string, unknown>[]).find((row) => String(row.id) === id)
            send(item ? 200 : 404, item ?? { error: 'Not found' })
          } else if (req.method === 'POST' && !id) {
            const body = JSON.parse(await collectBody())
            const item = { id: typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36), ...body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
            data.push(item)
            await save(data)
            send(201, item)
          } else if (req.method === 'PUT' && id) {
            const body = JSON.parse(await collectBody())
            const idx = (data as Record<string, unknown>[]).findIndex((row) => String(row.id) === id)
            if (idx === -1) return send(404, { error: 'Not found' })
            data[idx] = { ...(data[idx] as object), ...(body as object), id, updatedAt: new Date().toISOString() }
            await save(data)
            send(200, data[idx])
          } else if (req.method === 'DELETE' && id) {
            const before = data.length
            data = (data as Record<string, unknown>[]).filter((row) => String(row.id) !== id)
            if (data.length === before) return send(404, { error: 'Not found' })
            await save(data)
            send(200, { ok: true })
          } else {
            send(405, { error: 'Method not allowed' })
          }
        } catch (err) {
          console.error('shop-api error', err)
          send(500, { error: err instanceof Error ? err.message : 'Server error' })
        }
      })
    },
  }
}
