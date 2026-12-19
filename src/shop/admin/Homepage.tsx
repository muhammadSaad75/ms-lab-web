// Kapra Corner admin — Homepage Content: hero, section toggles, FAQs, policies.
import { useEffect, useState } from 'react'
import { PageTitle, inputCls, labelCls, Empty } from './admin-ui'
import { shopData, AdminWriteError } from '../../lib/shopData'
import type { HomepageContent, FaqItem, PolicyDoc } from '../../data/shop/types'

const blankHomepage: HomepageContent = { id: '', announcementEnabled: true, heroTitle: 'Your Style. Your Story.', heroSubtitle: 'Premium clothing for men, women and kids — crafted in natural fabrics, delivered across Pakistan.', heroButtonText: 'Shop Collections', heroButtonLink: '/shop/products/', sections: { featured: true, newArrivals: true, bestSellers: true, discounts: true, reviews: true, newsletter: true } }

export default function Homepage() {
  const [home, setHome] = useState<HomepageContent | null>(null)
  const [faqs, setFaqs] = useState<FaqItem[]>([])
  const [policies, setPolicies] = useState<PolicyDoc[]>([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([
      shopData.list<HomepageContent>('homepage'),
      shopData.list<FaqItem>('faqs', { limit: 200 }),
      shopData.list<PolicyDoc>('policies', { limit: 100 }),
    ]).then(([h, f, p]) => { if (!cancelled) { setHome(h.data[0] ?? blankHomepage); setFaqs(f.data); setPolicies(p.data) } }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  async function saveHome(patch: Partial<HomepageContent>) {
    if (!home) return
    try {
      await shopData.update<HomepageContent>('homepage', home.id, patch)
      setHome(h => h ? { ...h, ...patch } : h)
      setMessage('Homepage saved.')
    } catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  async function saveFaq(f: FaqItem) {
    try { await shopData.update<FaqItem>('faqs', f.id, f); setFaqs(prev => prev.map(x => x.id === f.id ? f : x)); setMessage('FAQ updated.') }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  async function addFaq() {
    const item: FaqItem = { id: crypto.randomUUID(), question: 'New question', answer: 'Answer text.', category: 'Shopping' }
    try { await shopData.create<FaqItem>('faqs', item); setFaqs(prev => [...prev, item]); setMessage('FAQ added — edit it below.') }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  async function removeFaq(id: string) {
    if (!confirm('Delete this FAQ?')) return
    try { await shopData.remove('faqs', id); setFaqs(prev => prev.filter(f => f.id !== id)); setMessage('FAQ deleted.') }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Delete failed.') }
  }

  async function savePolicies(id: string, body: string) {
    try { await shopData.update<PolicyDoc>('policies', id, { body }); setMessage('Policy updated.') }
    catch (err) { setMessage(err instanceof AdminWriteError ? err.message : 'Save failed.') }
  }

  return (
    <div>
      <PageTitle title="Homepage Content" desc="Hero, section visibility, FAQs and policies." />
      {message && <p role="status" className="mb-4 rounded-xl bg-forest/10 px-4 py-2 text-sm text-forest">{message}</p>}
      {home && (
        <div className="mb-6 space-y-4 rounded-2xl border border-[#D8D2C4] bg-white p-6">
          <h2 className="font-semibold">Hero</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="h-title" className={labelCls}>Hero title</label><input id="h-title" value={home.heroTitle} onChange={e => saveHome({ heroTitle: e.target.value })} className={inputCls} /></div>
            <div><label htmlFor="h-btn" className={labelCls}>Button label</label><input id="h-btn" value={home.heroButtonText} onChange={e => saveHome({ heroButtonText: e.target.value })} className={inputCls} /></div>
            <div className="sm:col-span-2"><label htmlFor="h-sub" className={labelCls}>Hero subtitle</label><textarea id="h-sub" rows={2} value={home.heroSubtitle} onChange={e => saveHome({ heroSubtitle: e.target.value })} className={`${inputCls} py-3`} /></div>
            <div className="sm:col-span-2"><label htmlFor="h-link" className={labelCls}>Button link</label><input id="h-link" value={home.heroButtonLink} onChange={e => saveHome({ heroButtonLink: e.target.value })} className={inputCls} /></div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(home.sections) as (keyof HomepageContent['sections'])[]).map(k => (
              <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={home.sections[k]} onChange={e => saveHome({ sections: { ...home.sections, [k]: e.target.checked } })} /> {k}</label>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={home.announcementEnabled} onChange={e => saveHome({ announcementEnabled: e.target.checked })} /> Announcement marquee enabled</label>
        </div>
      )}

      <div className="mb-6 rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">FAQs</h2>
          <button type="button" onClick={addFaq} className="rounded-full bg-forest px-4 py-2 text-sm text-cream">Add FAQ</button>
        </div>
        <div className="mt-4 space-y-3">
          {faqs.length === 0 ? <Empty text="No FAQs yet." /> : faqs.map(f => (
            <div key={f.id} className="grid gap-2 rounded-xl border border-[#D8D2C4] p-3 sm:grid-cols-[1fr_2fr_auto] sm:items-start">
              <input aria-label="Question" value={f.question} onChange={e => saveFaq({ ...f, question: e.target.value })} className={inputCls} />
              <textarea aria-label="Answer" rows={2} value={f.answer} onChange={e => saveFaq({ ...f, answer: e.target.value })} className={`${inputCls} py-2`} />
              <div className="flex gap-2">
                <input aria-label="Category" value={f.category} onChange={e => saveFaq({ ...f, category: e.target.value })} className={inputCls} />
                <button type="button" onClick={() => removeFaq(f.id)} className="rounded-lg border border-[#D8D2C4] px-3 py-2 text-sale">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#D8D2C4] bg-white p-6">
        <h2 className="font-semibold">Policies (shipping, returns, privacy, terms)</h2>
        <div className="mt-4 space-y-3">
          {policies.map(p => (
            <div key={p.id} className="rounded-xl border border-[#D8D2C4] p-3">
              <p className="text-sm font-medium">{p.title} <span className="text-xs text-slate-400">({p.key})</span></p>
              <textarea aria-label={`${p.title} body`} rows={4} value={p.body} onChange={e => savePolicies(p.id, e.target.value)} className={`${inputCls} mt-2 py-2`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
