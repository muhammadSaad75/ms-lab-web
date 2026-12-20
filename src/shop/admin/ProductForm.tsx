// Kapra Corner admin — Product create/edit form with validation and discount preview.
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { PageTitle, inputCls, labelCls, Empty } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import { computeDiscount, computeSavings, slugify, type Product, type ProductStatus } from '../../data/shop/types'
import { AIColorChanger } from '../../components/shop/AIColorChanger'
import { ImageUpload } from '../../components/shop/ImageUpload'

type FormState = {
  sku: string; name: string; slug: string; description: string; shortDescription: string
  images: string; mainImage: string; category: string; subcategory: string; brand: string
  originalPrice: string; salePrice: string; sizes: string; colours: string; stock: string
  status: ProductStatus; featured: boolean; newArrival: boolean; seoTitle: string; seoDescription: string; imageAlt: string
}

const empty: FormState = { sku: '', name: '', slug: '', description: '', shortDescription: '', images: '', mainImage: '', category: '', subcategory: '', brand: 'Kapra Corner', originalPrice: '', salePrice: '', sizes: '', colours: '', stock: '', status: 'active', featured: false, newArrival: false, seoTitle: '', seoDescription: '', imageAlt: '' }

export default function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(empty)
  const [loading, setLoading] = useState(!!id)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [aiVariants, setAiVariants] = useState<{ hex: string; url: string }[]>([])
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    shopData.list<Product>('products', { limit: 1000 }).then(r => {
      if (cancelled) return
      const p = r.data.find(x => x.id === id)
      if (!p) return
      setForm({
        sku: p.sku, name: p.name, slug: p.slug, description: p.description, shortDescription: p.shortDescription,
        images: p.images.join(', '), mainImage: p.mainImage, category: p.category, subcategory: p.subcategory ?? '', brand: p.brand,
        originalPrice: String(p.originalPrice), salePrice: p.salePrice ? String(p.salePrice) : '', sizes: p.sizes.join(', '),
        colours: p.colours.join(', '), stock: String(p.stock), status: p.status, featured: p.featured, newArrival: p.newArrival,
        seoTitle: p.seoTitle ?? '', seoDescription: p.seoDescription ?? '', imageAlt: p.imageAlt ?? '',
      })
    }).finally(() => setLoading(false))
    return () => { cancelled = true }
  }, [id])

  const original = Number(form.originalPrice) || 0
  const sale = form.salePrice ? Number(form.salePrice) : null
  const discount = computeDiscount(original, sale)
  const savings = computeSavings(original, sale)

  function set<K extends keyof FormState>(k: K, v: FormState[K]) { setForm(f => ({ ...f, [k]: v })) }

  function validate(): Record<string, string> {
    const e: Record<string, string> = {}
    if (!form.sku.trim()) e.sku = 'SKU is required'
    if (!form.name.trim()) e.name = 'Product name is required'
    if (!form.category.trim()) e.category = 'Category is required'
    if (!form.description.trim()) e.description = 'Description is required'
    if (!Number.isFinite(original) || original <= 0) e.originalPrice = 'Original price must be a positive number'
    if (sale !== null && (!Number.isFinite(sale) || sale < 0)) e.salePrice = 'Sale price must be a valid number (leave blank for no discount)'
    if (sale !== null && sale >= original && original > 0) e.salePrice = 'Sale price must be below the original price (no invalid discounts)'
    const n = Number(form.stock)
    if (!Number.isInteger(n) || n < 0) e.stock = 'Stock must be a whole number 0 or greater'
    return e
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return
    setSaving(true)
    const now = new Date().toISOString()
    const payload = {
      sku: form.sku.trim(), name: form.name.trim(), slug: form.slug.trim() || slugify(form.name),
      description: form.description, shortDescription: form.shortDescription,
      images: form.images.split(',').map(s => s.trim()).filter(Boolean),
      mainImage: form.mainImage.trim() || form.images.split(',')[0]?.trim() || '',
      category: form.category.trim(), subcategory: form.subcategory.trim() || null, brand: form.brand.trim() || 'Kapra Corner',
      originalPrice: original, salePrice: sale !== null ? sale : null,
      sizes: form.sizes.split(',').map(s => s.trim()).filter(Boolean),
      colours: form.colours.split(',').map(s => s.trim()).filter(Boolean),
      stock: Number(form.stock), status: form.status, featured: form.featured, newArrival: form.newArrival,
      seoTitle: form.seoTitle.trim() || null, seoDescription: form.seoDescription.trim() || null,
      imageAlt: form.imageAlt.trim() || null,
    }
    try {
      if (id) {
        await shopData.update<Product>('products', id, { ...payload, updatedAt: now })
        setMessage('Product updated.')
        navigate('/shop/admin/products')
      } else {
        await shopData.create<Product>('products', { ...payload, id: crypto.randomUUID(), createdAt: now, updatedAt: now })
        setMessage('Product created.')
        navigate('/shop/admin/products')
      }
    } catch (err) {
      setMessage(err instanceof AdminWriteError ? err.message : 'Save failed. Please try again.')
      setSaving(false)
    }
  }

  function addAiVariant(hex: string, url: string) {
    setAiVariants(prev => {
      if (prev.some(v => v.hex === hex)) return prev
      const next = [...prev, { hex, url }]
      const images = form.images ? [...form.images.split(',').map(s => s.trim()).filter(Boolean), url] : [url]
      const colours = form.colours ? [...form.colours.split(',').map(s => s.trim()).filter(Boolean), hex] : [hex]
      setForm(f => ({ ...f, images: images.join(', '), colours: colours.join(', ') }))
      return next
    })
  }

  function removeAiVariant(hex: string) {
    setAiVariants(prev => prev.filter(v => v.hex !== hex))
    const images = form.images.split(',').map(s => s.trim()).filter(Boolean).filter(u => u !== prevVariantUrl(hex))
    const colours = form.colours.split(',').map(s => s.trim()).filter(Boolean).filter(c => c !== hex)
    setForm(f => ({ ...f, images: images.join(', '), colours: colours.join(', ') }))
  }

  function prevVariantUrl(hex: string) {
    const v = aiVariants.find(x => x.hex === hex)
    return v ? v.url : ''
  }

  async function handleImageUpload(dataUrl: string) {
    setUploadingImage(true)
    const images = form.images ? [...form.images.split(',').map(s => s.trim()).filter(Boolean), dataUrl] : [dataUrl]
    setForm(f => ({ ...f, images: images.join(', ') }))
    setUploadingImage(false)
  }

  if (loading) return <p className="text-sm text-slate-500">Loading…</p>

  return (
    <div>
      <PageTitle title={id ? 'Edit product' : 'New product'} desc={id ? 'Update this product. Sale price must be below original.' : 'Add a product with images, sizes, colours and pricing.'} actions={<Link to="/shop/admin/products" className="rounded-full border border-[#D8D2C4] bg-white px-4 py-2 text-sm">Back to products</Link>} />
      {message && <p role="status" className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">{message}</p>}
      <form onSubmit={submit} className="space-y-6 rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="f-sku" className={labelCls}>SKU *</label><input id="f-sku" value={form.sku} onChange={e => set('sku', e.target.value)} className={inputCls} />{errors.sku && <p className="mt-1 text-xs text-sale">{errors.sku}</p>}</div>
          <div><label htmlFor="f-name" className={labelCls}>Product name *</label><input id="f-name" value={form.name} onChange={e => set('name', e.target.value)} className={inputCls} />{errors.name && <p className="mt-1 text-xs text-sale">{errors.name}</p>}</div>
          <div><label htmlFor="f-slug" className={labelCls}>Slug (auto from name)</label><input id="f-slug" value={form.slug} onChange={e => set('slug', e.target.value)} placeholder={slugify(form.name || 'product')} className={inputCls} /></div>
          <div><label htmlFor="f-category" className={labelCls}>Category *</label><input id="f-category" value={form.category} onChange={e => set('category', e.target.value)} placeholder="e.g. Men's Collection" className={inputCls} />{errors.category && <p className="mt-1 text-xs text-sale">{errors.category}</p>}</div>
          <div><label htmlFor="f-subcategory" className={labelCls}>Subcategory</label><input id="f-subcategory" value={form.subcategory} onChange={e => set('subcategory', e.target.value)} className={inputCls} /></div>
          <div><label htmlFor="f-brand" className={labelCls}>Brand</label><input id="f-brand" value={form.brand} onChange={e => set('brand', e.target.value)} className={inputCls} /></div>
        </div>

        <div><label htmlFor="f-desc" className={labelCls}>Description *</label><textarea id="f-desc" rows={4} value={form.description} onChange={e => set('description', e.target.value)} className={`${inputCls} py-3`} />{errors.description && <p className="mt-1 text-xs text-sale">{errors.description}</p>}</div>
        <div><label htmlFor="f-short" className={labelCls}>Short description</label><input id="f-short" value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)} className={inputCls} /></div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="f-images" className={labelCls}>Image URLs (comma-separated)</label><input id="f-images" value={form.images} onChange={e => set('images', e.target.value)} placeholder="/shop/images/swatch-forest.svg, /shop/images/swatch-cream.svg" className={inputCls} /></div>
          <div><label htmlFor="f-main" className={labelCls}>Main image URL</label><input id="f-main" value={form.mainImage} onChange={e => set('mainImage', e.target.value)} placeholder="/shop/images/swatch-forest.svg" className={inputCls} /></div>
        </div>

        <div className="rounded-xl border border-[#D8D2C4] bg-[#F9F8F4] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-charcoal uppercase tracking-wider">AI Colour Variations</h3>
            <span className="text-[10px] font-semibold text-sale bg-sale/10 px-2 py-1 rounded">{aiVariants.length} generated</span>
          </div>
          <AIColorChanger productImage={form.mainImage || undefined} onColorChange={addAiVariant} className="mb-4" />
          {aiVariants.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {aiVariants.map(v => (
                <div key={v.hex} className="flex items-center gap-2 rounded-lg border border-[#D8D2C4] bg-white px-3 py-2">
                  <img src={v.url} alt={`${v.hex} variant`} className="h-12 w-12 rounded object-cover" />
                  <span className="text-xs font-medium text-charcoal truncate max-w-[80px]">{v.hex}</span>
                  <button type="button" onClick={() => removeAiVariant(v.hex)} className="h-6 w-6 rounded-full border border-sale text-sale hover:bg-sale hover:text-white transition" aria-label={`Remove ${v.hex}`}>×</button>
                </div>
              ))}
              <p className="mt-3 text-xs text-slate-500">Generated colour variants are added to the product's image URLs and colours list.</p>
            </div>
          )}
        </div>

        <ImageUpload productId={id || undefined} onImageAdded={handleImageUpload} />

        <div className="grid gap-4 sm:grid-cols-3">
          <div><label htmlFor="f-orig" className={labelCls}>Original price (Rs.) *</label><input id="f-orig" inputMode="decimal" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value)} className={inputCls} />{errors.originalPrice && <p className="mt-1 text-xs text-sale">{errors.originalPrice}</p>}</div>
          <div><label htmlFor="f-sale" className={labelCls}>Sale price (Rs.) — leave blank for none</label><input id="f-sale" inputMode="decimal" value={form.salePrice} onChange={e => set('salePrice', e.target.value)} className={inputCls} />{errors.salePrice && <p className="mt-1 text-xs text-sale">{errors.salePrice}</p>}</div>
          <div><label htmlFor="f-stock" className={labelCls}>Stock *</label><input id="f-stock" inputMode="numeric" value={form.stock} onChange={e => set('stock', e.target.value)} className={inputCls} />{errors.stock && <p className="mt-1 text-xs text-sale">{errors.stock}</p>}</div>
        </div>

        <div className="rounded-xl bg-cream p-4 text-sm">
          {sale !== null && original > 0 && sale < original ? (
            <p>Discount: <strong>{discount}%</strong> · Savings: <strong>Rs. {savings.toLocaleString()}</strong> · Sale price: Rs. {sale.toLocaleString()}</p>
          ) : sale !== null && sale >= original ? (
            <p className="text-sale">Invalid discount: sale price must be below the original price.</p>
          ) : (
            <p>No active discount.</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="f-sizes" className={labelCls}>Sizes (comma-separated)</label><input id="f-sizes" value={form.sizes} onChange={e => set('sizes', e.target.value)} placeholder="S, M, L, XL" className={inputCls} /></div>
          <div><label htmlFor="f-colours" className={labelCls}>Colours (comma-separated)</label><input id="f-colours" value={form.colours} onChange={e => set('colours', e.target.value)} placeholder="Forest Green, Cream" className={inputCls} /></div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div><label htmlFor="f-status" className={labelCls}>Status</label><select id="f-status" value={form.status} onChange={e => set('status', e.target.value as ProductStatus)} className={inputCls}><option value="active">Active</option><option value="draft">Draft</option><option value="out-of-stock">Out of stock</option><option value="discontinued">Discontinued</option></select></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={e => set('featured', e.target.checked)} /> Featured</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.newArrival} onChange={e => set('newArrival', e.target.checked)} /> New arrival</label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="f-seo-t" className={labelCls}>SEO title</label><input id="f-seo-t" value={form.seoTitle} onChange={e => set('seoTitle', e.target.value)} className={inputCls} /></div>
          <div><label htmlFor="f-seo-d" className={labelCls}>SEO description</label><input id="f-seo-d" value={form.seoDescription} onChange={e => set('seoDescription', e.target.value)} className={inputCls} /></div>
        </div>
        <div><label htmlFor="f-alt" className={labelCls}>Image alt text</label><input id="f-alt" value={form.imageAlt} onChange={e => set('imageAlt', e.target.value)} className={inputCls} /></div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="rounded-full bg-forest px-6 py-3 text-sm font-medium text-cream disabled:opacity-50">{saving ? 'Saving…' : id ? 'Update product' : 'Create product'}</button>
          <Link to="/shop/admin/products" className="rounded-full border border-[#D8D2C4] bg-white px-6 py-3 text-sm">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
