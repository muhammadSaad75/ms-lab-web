// Cloudflare Pages function: /api/shop/* backed by a D1 table.
import { shopSeed } from '../seed-data.mjs'

const COLLECTIONS = new Set(Object.keys(shopSeed))

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } })

async function ensureSeeded(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS shop_items (collection TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY (collection, id))').bind().run()
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_shop_items_collection ON shop_items (collection)').bind().run()
  const row = await env.DB.prepare('SELECT COUNT(*) AS c FROM shop_items').bind().first()
  if (row && row.c > 0) return
  const now = new Date().toISOString()
  for (const [collection, items] of Object.entries(shopSeed)) {
    if (!Array.isArray(items)) continue
    for (const item of items) {
      if (!item || item.id == null) continue
      await env.DB.prepare('INSERT OR IGNORE INTO shop_items (collection, id, data, updated_at) VALUES (?,?,?,?)')
        .bind(collection, String(item.id), JSON.stringify(item), now)
        .run()
    }
  }
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url)
  const parts = url.pathname.replace(/^\/api\/shop\/?/, '').split('/').filter(Boolean)
  const collection = parts[0]
  const id = parts[1]
  if (!COLLECTIONS.has(collection)) return json(404, { error: 'Not found' })

  try {
    await ensureSeeded(env)

    if (request.method === 'GET' && !id) {
      const { results } = await env.DB.prepare('SELECT data FROM shop_items WHERE collection = ?').bind(collection).all()
      const items = results.map((r) => JSON.parse(r.data))
      return json(200, { data: items, total: items.length, page: 1, limit: items.length, totalPages: 1 })
    }

    if (request.method === 'GET' && id) {
      const row = await env.DB.prepare('SELECT data FROM shop_items WHERE collection = ? AND id = ?').bind(collection, id).first()
      return row ? json(200, JSON.parse(row.data)) : json(404, { error: 'Not found' })
    }

    if (request.method === 'POST' && !id) {
      const body = await request.json().catch(() => null)
      if (!body || typeof body !== 'object') return json(400, { error: 'Invalid body' })
      const now = new Date().toISOString()
      const item = { id: crypto.randomUUID(), ...body, createdAt: body.createdAt ?? now, updatedAt: now }
      await env.DB.prepare('INSERT INTO shop_items (collection, id, data, updated_at) VALUES (?,?,?,?)')
        .bind(collection, item.id, JSON.stringify(item), now)
        .run()
      return json(201, item)
    }

    if (request.method === 'PUT' && id) {
      const existing = await env.DB.prepare('SELECT data FROM shop_items WHERE collection = ? AND id = ?').bind(collection, id).first()
      if (!existing) return json(404, { error: 'Not found' })
      const body = await request.json().catch(() => ({}))
      const merged = { ...JSON.parse(existing.data), ...body, id, updatedAt: new Date().toISOString() }
      await env.DB.prepare('UPDATE shop_items SET data = ?, updated_at = ? WHERE collection = ? AND id = ?')
        .bind(JSON.stringify(merged), merged.updatedAt, collection, id)
        .run()
      return json(200, merged)
    }

    if (request.method === 'DELETE' && id) {
      const res = await env.DB.prepare('DELETE FROM shop_items WHERE collection = ? AND id = ?').bind(collection, id).run()
      if (!res.meta || res.meta.changes === 0) return json(404, { error: 'Not found' })
      return json(200, { ok: true })
    }

    return json(405, { error: 'Method not allowed' })
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : 'Server error' })
  }
}