// Kapra Corner admin — Categories: create/edit/delete.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageTitle, Empty, inputCls, labelCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Category } from '../../data/shop/types'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const empty = { name: '', slug: '', description: '', parent: '', seoTitle: '', seoDescription: '', status: 'active' as 'active' | 'inactive', sortOrder: '0' }

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    shopData.list<Category>('categories', { limit: 1000 }).then(r => { if (!cancelled) setCategories(r.data) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  function edit(c: Category) { setEditing(c.id); setForm({ name: c.name, slug: c.slug, description: c.description, parent: c.parent ?? '', seoTitle: c.seoTitle ?? '', seoDescription: c.seoDescription ?? '', status: c.status, sortOrder: String(c.sortOrder) }) }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.slug.trim() || !/^[a-z0-9-]+$/.test(form.slug.trim())) e.slug = 'Slug must be lowercase letters, numbers and hyphens'
    const dup = categories.some(c => c.slug.trim() === form.slug.trim() && c.id !== editing)
    if (dup) e.slug = 'Slug already exists'
    return e
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const err = validate()
    setErrors(err)
    if (Object.keys(err).length) return
    const payload = { name: form.name.trim(), slug: form.slug.trim(), description: form.description, parent: form.parent || null, seoTitle: form.seoTitle || null, seoDescription: form.seoDescription || null, status: form.status, sortOrder: Number(form.sortOrder) || 0 }
    try {
      if (editing) {
        await shopData.update<Category>('categories', editing, payload)
        setMessage('Category updated.')
        setEditing(null)
      } else {
        await shopData.create<Category>('categories', { id: crypto.randomUUID(), image: null, ...payload })
        setMessage('Category created.')
      }
      setForm(empty)
      setCategories(prev => editing ? prev.map(c => c.id === editing ? { ...c, ...payload } : c) : [...prev, { id: 'new', ...payload, image: null }])
    } catch (err) {
      setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.')
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this category?')) return
    try { await shopData.remove('categories', id); setCategories(prev => prev.filter(c => c.id !== id)); setMessage('Category deleted.') }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Delete failed.') }
  }

  return (
    <div>
      <PageTitle title="Categories" desc="Manage the storefront categories." actions={<Link to="/shop/admin/products" className="rounded-full bg-forest px-4 py-2 text-sm text-cream">Manage products</Link>} />
      {message && <p role="status" className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">{message}</p>}
      <form onSubmit={submit} className="mb-6 space-y-4 rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <h2 className="font-semibold">{editing ? 'Edit category' : 'New category'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="c-name" className={labelCls}>Name *</label><input id="c-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />{errors.name && <p className="mt-1 text-xs text-sale">{errors.name}</p>}</div>
          <div><label htmlFor="c-slug" className={labelCls}>Slug *</label><input id="c-slug" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))} placeholder="men" className={inputCls} />{errors.slug && <p className="mt-1 text-xs text-sale">{errors.slug}</p>}</div>
          <div><label htmlFor="c-parent" className={labelCls}>Parent category (optional)</label><input id="c-parent" value={form.parent} onChange={e => setForm(f => ({ ...f, parent: e.target.value }))} placeholder="Leave blank for top-level" className={inputCls} /></div>
          <div><label htmlFor="c-sort" className={labelCls}>Sort order</label><input id="c-sort" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: e.target.value }))} className={inputCls} /></div>
        </div>
        <div><label htmlFor="c-desc" className={labelCls}>Description</label><textarea id="c-desc" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={`${inputCls} py-3`} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="c-st" className={labelCls}>SEO title</label><input id="c-st" value={form.seoTitle} onChange={e => setForm(f => ({ ...f, seoTitle: e.target.value }))} className={inputCls} /></div>
          <div><label htmlFor="c-se" className={labelCls}>SEO description</label><input id="c-se" value={form.seoDescription} onChange={e => setForm(f => ({ ...f, seoDescription: e.target.value }))} className={inputCls} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.status === 'active'} onChange={e => setForm(f => ({ ...f, status: e.target.checked ? 'active' : 'inactive' }))} /> Active</label>
        <div className="flex gap-2">
          <button type="submit" className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream">{editing ? 'Update' : 'Create'}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm(empty); setErrors({}) }} className="rounded-full border border-[#D8D2C4] bg-white px-5 py-2.5 text-sm">Cancel</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-[#D8D2C4] bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-[#D8D2C4] text-left text-xs uppercase tracking-wide text-slate-400"><th className="p-3">Name</th><th className="p-3">Slug</th><th className="p-3">Sort</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {categories.length === 0 ? <tr><td colSpan={5} className="p-6"><Empty text="No categories yet." /></td></tr> : categories.sort((a, b) => a.sortOrder - b.sortOrder).map(c => (
              <tr key={c.id} className="border-b border-[#EDEAE0] last:border-0">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3 text-slate-500">{c.slug}</td>
                <td className="p-3">{c.sortOrder}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${c.status === 'active' ? 'bg-forest/10 text-forest' : 'bg-slate-100 text-slate-600'}`}>{c.status}</span></td>
                <td className="p-3"><div className="flex gap-1">
                  <button type="button" aria-label={`Edit ${c.name}`} onClick={() => edit(c)} className="rounded-lg border border-[#D8D2C4] p-2 hover:bg-forest/10"><Pencil className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Delete ${c.name}`} onClick={() => remove(c.id)} className="rounded-lg border border-[#D8D2C4] p-2 text-sale hover:bg-sale/10"><Trash2 className="h-4 w-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
