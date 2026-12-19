// Kapra Corner admin — Import / Export: CSV + XLSX import (preview, validation,
// duplicate SKU handling, update-existing option, detailed report + error report)
// and CSV + XLSX export.
import { useRef, useState } from 'react'
import { PageTitle, Empty, inputCls } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { Product, ProductStatus } from '../../data/shop/types'
import { computeDiscount, computeSavings, formatMoney } from '../../data/shop/types'
import { parseCsv, toCsv, download } from '../../lib/csv'
import * as XLSX from 'xlsx'
import { Upload, Download, FileSpreadsheet, AlertTriangle, CheckCircle2 } from 'lucide-react'

type Row = Record<string, string | undefined>
type Issue = { row: number | string; sku: string; message: string }

const REQUIRED = ['SKU', 'Product Name', 'Category', 'Original Price', 'Stock']

const HEADER_ALIASES: Record<string, string> = {
  'product name': 'name', name: 'name', 'product_name': 'name',
  sku: 'sku', 'product code': 'sku', code: 'sku',
  description: 'description', 'short description': 'shortDescription', short: 'shortDescription',
  category: 'category', subcategory: 'subcategory', brand: 'brand',
  'original price': 'originalPrice', price: 'originalPrice', 'mrp': 'originalPrice',
  'sale price': 'salePrice', 'discount price': 'salePrice', 'selling price': 'salePrice',
  stock: 'stock', quantity: 'stock', 'stock quantity': 'stock',
  sizes: 'sizes', size: 'sizes',
  colours: 'colours', colors: 'colours', color: 'colours',
  'image urls': 'images', images: 'images', image: 'images',
  'main image': 'mainImage',
  'seo title': 'seoTitle', 'seo description': 'seoDescription', metatitle: 'seoTitle', metadescription: 'seoDescription',
  status: 'status', featured: 'featured', 'new arrival': 'newArrival', newarrival: 'newArrival',
}

const STATUSES: ProductStatus[] = ['active', 'draft', 'out-of-stock', 'discontinued']

function normalizeHeader(h: string) { return (h ?? '').toString().trim().toLowerCase().replace(/[\s-]+/g, ' ') }

function toBool(v: string | undefined): boolean {
  const s = (v ?? '').trim().toLowerCase()
  return ['true', '1', 'yes', 'y', 'on'].includes(s)
}

function num(v: string | undefined): number | null {
  const n = Number(String(v ?? '').replace(/[^0-9.-]/g, ''))
  return v === undefined || String(v).trim() === '' || Number.isNaN(n) ? null : n
}

function parseRows(rows: Row[]): { products: Partial<Product>[]; issues: Issue[]; warnings: string[] } {
  const issues: Issue[] = []
  const warnings: string[] = []
  const headers = Object.keys(rows[0] ?? {})
  const col = (name: string) => {
    const key = normalizeHeader(name)
    const match = headers.find(h => normalizeHeader(h) === key)
    return match
  }
  const missing = REQUIRED.filter(r => !col(r))
  if (missing.length) warnings.push(`Missing required columns: ${missing.join(', ')} (rows using these columns will be invalid)`)

  const products: Partial<Product>[] = []
  rows.forEach((row, idx) => {
    const line = idx + 2 // header is line 1
    const get = (name: string) => { const k = col(name); return k ? row[k] : undefined }
    const sku = (get('SKU') ?? '').trim()
    const name = (get('Product Name') ?? '').trim()
    const category = (get('Category') ?? '').trim()
    const original = num(get('Original Price'))
    const stock = num(get('Stock'))
    const saleRaw = get('Sale Price')
    const sale = saleRaw && String(saleRaw).trim() !== '' ? num(saleRaw) : null
    const errors: string[] = []
    if (!sku) errors.push('Missing SKU')
    if (!name) errors.push('Missing product name')
    if (!category) errors.push('Missing category')
    if (original === null || original <= 0) errors.push('Original price must be a positive number')
    if (stock === null || !Number.isInteger(stock) || stock < 0) errors.push('Stock must be a whole number 0 or greater')
    if (sale !== null && (original === null || sale >= original)) errors.push('Sale price must be below original price')
    const statusRaw = (get('Status') ?? '').trim().toLowerCase()
    const status = STATUSES.includes(statusRaw as ProductStatus) ? statusRaw as ProductStatus : 'active'
    const images = (get('Image URLs') ?? '').split(/[;,]/).map((s: string) => s.trim()).filter(Boolean)
    const sizes = (get('Sizes') ?? '').split(/[;,]/).map((s: string) => s.trim()).filter(Boolean)
    const colours = (get('Colours') ?? '').split(/[;,]/).map((s: string) => s.trim()).filter(Boolean)
    if (errors.length) {
      errors.forEach(e => issues.push({ row: line, sku: sku || '—', message: e }))
      return
    }
    products.push({
      sku, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      description: get('Description') ?? '',
      shortDescription: get('Short Description') ?? '',
      images, mainImage: images[0] ?? '',
      category, subcategory: get('Subcategory')?.trim() || null, brand: get('Brand')?.trim() || 'Kapra Corner',
      originalPrice: original as number, salePrice: sale, sizes, colours, stock: stock as number, status,
      featured: toBool(get('Featured')), newArrival: toBool(get('New Arrival')),
      seoTitle: get('SEO Title')?.trim() || null, seoDescription: get('SEO Description')?.trim() || null,
      imageAlt: get('Image Alt')?.trim() || null,
      id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    })
  })
  return { products, issues, warnings }
}

const TEMPLATE_COLUMNS = ['SKU', 'Product Name', 'Description', 'Short Description', 'Category', 'Subcategory', 'Brand', 'Original Price', 'Sale Price', 'Stock', 'Sizes', 'Colours', 'Image URLs', 'Main Image', 'SEO Title', 'SEO Description', 'Status', 'Featured', 'New Arrival']

export default function ImportExport() {
  const [mode, setMode] = useState<'import' | 'export'>('import')
  const [data, setData] = useState<Row[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [updateExisting, setUpdateExisting] = useState(false)
  const [preview, setPreview] = useState<{ products: Partial<Product>[]; issues: Issue[]; warnings: string[] } | null>(null)
  const [existingSkus, setExistingSkus] = useState<string[]>([])
  const [report, setReport] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function loadExisting() {
    const r = await shopData.list<Product>('products', { limit: 1000 })
    setExistingSkus(r.data.map(p => p.sku))
  }

  function handleFile(file: File) {
    setErrorMsg('')
    setPreview(null)
    setReport(null)
    const ext = file.name.split('.').pop()?.toLowerCase()
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        if (ext === 'csv') {
          const rows = parseCsv(String(reader.result))
          const [header, ...body] = rows
          const keys = header.map(normalizeHeader)
          const mapped: Row[] = body.map(r => {
            const o: Row = {}
            keys.forEach((k, i) => { o[k] = r[i] ?? '' })
            return o
          })
          setHeaders(Object.keys(mapped[0] ?? {}))
          setData(mapped)
        } else if (ext === 'xlsx' || ext === 'xls') {
          const wb = XLSX.read(reader.result, { type: 'array' })
          const first = wb.SheetNames[0]
          const rows = XLSX.utils.sheet_to_json<Row>(wb.Sheets[first], { defval: '' })
          setHeaders(Object.keys(rows[0] ?? {}))
          setData(rows)
        } else {
          setErrorMsg('Unsupported file type. Choose a .csv or .xlsx file.')
          return
        }
        setMode('import')
      } catch (e) {
        setErrorMsg(e instanceof Error ? e.message : 'Could not read file.')
      }
    }
    reader.readAsArrayBuffer(file)
  }

  function showPreview() {
    if (!data.length) return
    loadExisting().then(() => setPreview(parseRows(data)))
  }

  async function runImport() {
    if (!preview) return
    setBusy(true)
    setErrorMsg('')
    const existing = new Set(existingSkus)
    const toCreate: Partial<Product>[] = []
    const toUpdate: Partial<Product>[] = []
    const duplicateIssues: Issue[] = []
    for (const p of preview.products) {
      const dup = existing.has(p.sku!)
      if (dup && !updateExisting) duplicateIssues.push({ row: '—', sku: p.sku!, message: 'SKU already exists (enable "update existing" to update)' })
      else if (dup) toUpdate.push(p)
      else toCreate.push(p)
    }
    let created = 0, updated = 0
    const failures: Issue[] = [...preview.issues, ...duplicateIssues]
    try {
      for (const p of toCreate) {
        try { await shopData.create<Product>('products', p as Product); created++ } catch (e) { failures.push({ row: '—', sku: p.sku ?? '—', message: e instanceof AdminWriteError ? e.message : 'Create failed' }) }
      }
      for (const p of toUpdate) {
        try {
          const match = (await shopData.list<Product>('products', { limit: 1000 })).data.find(x => x.sku === p.sku)
          if (match) { await shopData.update<Product>('products', match.id, { ...p, id: match.id, createdAt: match.createdAt }); updated++ }
          else failures.push({ row: '—', sku: p.sku ?? '—', message: 'Existing product not found for update' })
        } catch (e) { failures.push({ row: '—', sku: p.sku ?? '—', message: e instanceof AdminWriteError ? e.message : 'Update failed' }) }
      }
      setReport(`Created: ${created}. Updated: ${updated}. Invalid/duplicate rows: ${failures.length}.`)
      if (failures.length) {
        download('import-errors.csv', toCsv([['Row', 'SKU', 'Error'], ...failures.map(f => [f.row, f.sku, f.message])]), 'text/csv;charset=utf-8')
        setErrorMsg(`Import finished with ${failures.length} failed/duplicate row(s). An error report (CSV) was downloaded.`)
      } else setErrorMsg('')
      setPreview(null)
      setData([])
      const r = await shopData.list<Product>('products', { limit: 1000 })
      setExistingSkus(r.data.map(p => p.sku))
    } finally {
      setBusy(false)
    }
  }

  function exportCsv() {
    shopData.list<Product>('products', { limit: 1000 }).then(r => {
      const rows: (string | number)[][] = [TEMPLATE_COLUMNS]
      for (const p of r.data) {
        rows.push([p.sku, p.name, p.description, p.shortDescription, p.category, p.subcategory ?? '', p.brand, String(p.originalPrice), p.salePrice ?? '', String(p.stock), p.sizes.join(';'), p.colours.join(';'), p.images.join(';'), p.mainImage, p.seoTitle ?? '', p.seoDescription ?? '', p.status, p.featured ? 'true' : 'false', p.newArrival ? 'true' : 'false'])
      }
      download('kapra-products.csv', '\uFEFF' + toCsv(rows), 'text/csv;charset=utf-8')
    }).catch(() => setErrorMsg('Export failed.'))
  }

  function exportXlsx() {
    shopData.list<Product>('products', { limit: 1000 }).then(r => {
      const rows: (string | number)[][] = [TEMPLATE_COLUMNS]
      for (const p of r.data) {
        rows.push([p.sku, p.name, p.description, p.shortDescription, p.category, p.subcategory ?? '', p.brand, p.originalPrice, p.salePrice ?? '', p.stock, p.sizes.join(';'), p.colours.join(';'), p.images.join(';'), p.mainImage, p.seoTitle ?? '', p.seoDescription ?? '', p.status, p.featured ? 'true' : 'false', p.newArrival ? 'true' : 'false'])
      }
      const ws = XLSX.utils.aoa_to_sheet(rows)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Products')
      XLSX.writeFile(wb, 'kapra-products.xlsx')
    }).catch(() => setErrorMsg('Export failed.'))
  }

  function downloadTemplate() {
    const sample = [TEMPLATE_COLUMNS, ['KC-M-999', 'Sample Product', 'Sample description.', 'Sample short', "Men's Collection", 'Shirts', 'Kapra Corner', '5000', '3500', '10', 'M, L', 'Forest Green', '/shop/images/swatch-forest.svg', '/shop/images/swatch-forest.svg', 'Sample Product — Kapra Corner', 'Sample product description.', 'active', 'true', 'true']]
    download('kapra-import-template.csv', '\uFEFF' + toCsv(sample), 'text/csv;charset=utf-8')
  }

  return (
    <div>
      <PageTitle title="Import / Export" desc="Bulk manage the catalogue: CSV or XLSX import with preview and validation, and CSV/XLSX export." />
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setMode('import')} className={`rounded-full px-5 py-2 text-sm font-medium ${mode === 'import' ? 'bg-forest text-cream' : 'border border-[#D8D2C4] bg-white'}`}>Import</button>
        <button type="button" onClick={() => setMode('export')} className={`rounded-full px-5 py-2 text-sm font-medium ${mode === 'export' ? 'bg-forest text-cream' : 'border border-[#D8D2C4] bg-white'}`}>Export</button>
        <button type="button" onClick={downloadTemplate} className="inline-flex items-center gap-2 rounded-full border border-[#D8D2C4] bg-white px-4 py-2 text-sm"><Download className="h-4 w-4" /> Download template (CSV)</button>
      </div>

      {mode === 'import' ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#D8D2C4] bg-white p-6">
            <h2 className="font-semibold">1. Upload file</h2>
            <p className="mt-1 text-sm text-slate-500">Supported: .csv and .xlsx/.xls. Required columns: {REQUIRED.join(', ')}.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} className="text-sm" />
              <button type="button" onClick={showPreview} disabled={!data.length} className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream disabled:opacity-40">Show preview</button>
            </div>
            {errorMsg && <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-sale"><AlertTriangle className="h-4 w-4" />{errorMsg}</p>}
          </div>

          {preview && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#D8D2C4] bg-white p-6">
                <h2 className="font-semibold">2. Preview</h2>
                {preview.warnings.length > 0 && <ul className="mt-2 space-y-1 text-sm text-amber-700">{preview.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>}
                <p className="mt-2 text-sm">{preview.products.length} row(s) valid · {preview.issues.length} issue(s)</p>
                <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={updateExisting} onChange={e => setUpdateExisting(e.target.checked)} /> Update existing products with matching SKUs</label>
                <div className="mt-4 max-h-80 overflow-auto rounded-xl border border-[#D8D2C4]">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-cream"><tr className="text-left text-xs uppercase text-slate-400"><th className="p-2">Row</th><th className="p-2">SKU</th><th className="p-2">Name</th><th className="p-2">Price</th><th className="p-2">Stock</th><th className="p-2">Status</th><th className="p-2">Result</th></tr></thead>
                    <tbody>
                      {preview.products.slice(0, 50).map((p, i) => (
                        <tr key={i} className="border-t border-[#D8D2C4]">
                          <td className="p-2">{i + 2}</td><td className="p-2">{p.sku}</td><td className="p-2">{p.name}</td>
                          <td className="p-2">Rs. {p.originalPrice}{p.salePrice ? ` → Rs. ${p.salePrice}` : ''} ({computeDiscount(p.originalPrice!, p.salePrice ?? null)}%)</td>
                          <td className="p-2">{p.stock}</td><td className="p-2">{p.status}</td>
                          <td className="p-2 text-forest"><CheckCircle2 className="inline h-4 w-4" /> valid</td>
                        </tr>
                      ))}
                      {preview.issues.map((iss, i) => (
                        <tr key={`iss-${i}`} className="border-t border-sale/30 bg-sale/5">
                          <td className="p-2">{iss.row}</td><td className="p-2">{iss.sku}</td><td className="p-2" colSpan={3}>{iss.message}</td>
                          <td className="p-2 text-sale"><AlertTriangle className="inline h-4 w-4" /> invalid</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={runImport} disabled={busy || preview.products.length === 0} className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream disabled:opacity-40">{busy ? 'Importing…' : 'Confirm import'}</button>
                  <button type="button" onClick={() => { setPreview(null); setData([]) }} className="rounded-full border border-[#D8D2C4] bg-white px-5 py-2.5 text-sm">Cancel</button>
                </div>
              </div>
              {report && <p role="status" className="rounded-xl bg-forest/10 px-4 py-3 text-sm text-forest">{report}</p>}
            </div>
          )}

          {!preview && data.length > 0 && (
            <div className="rounded-2xl border border-[#D8D2C4] bg-white p-6">
              <h2 className="font-semibold">Preview data ({data.length} rows)</h2>
              <p className="mt-1 text-sm text-slate-500">Click "Show preview" to validate rows and detect duplicate SKUs.</p>
              <div className="mt-4 max-h-60 overflow-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs uppercase text-slate-400">{headers.slice(0, 8).map((h, i) => <th key={i} className="p-2">{h}</th>)}</tr></thead>
                  <tbody>{data.slice(0, 20).map((r, i) => <tr key={i} className="border-t border-[#D8D2C4]">{headers.slice(0, 8).map((h, j) => <td key={j} className="p-2">{r[h] ?? ''}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#D8D2C4] bg-white p-6">
          <h2 className="font-semibold">Export the catalogue</h2>
          <p className="mt-1 text-sm text-slate-500">Download all products as CSV or XLSX with the import columns.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream"><Download className="h-4 w-4" /> Export CSV</button>
            <button type="button" onClick={exportXlsx} className="inline-flex items-center gap-2 rounded-full border border-[#D8D2C4] bg-white px-5 py-2.5 text-sm"><FileSpreadsheet className="h-4 w-4" /> Export XLSX</button>
          </div>
        </div>
      )}
    </div>
  )
}
