// Kapra Corner admin shared primitives.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function PageTitle({ title, desc, actions }: { title: string; desc?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {desc && <p className="mt-1 text-sm text-slate-500">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-[#D8D2C4] bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

export function AdminBadge({ tone }: { tone: 'green' | 'red' | 'amber' | 'gray' | 'blue' }) {
  const c = { green: 'bg-forest/10 text-forest', red: 'bg-sale/10 text-sale', amber: 'bg-amber-100 text-amber-800', gray: 'bg-slate-100 text-slate-600', blue: 'bg-sky-100 text-sky-800' }[tone]
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${c}`} />
}

export function Empty({ text }: { text: string }) {
  return <p className="py-12 text-center text-sm text-slate-500">{text}</p>
}

export const inputCls = 'min-h-11 w-full rounded-lg border border-[#D8D2C4] bg-white px-3 text-sm outline-none focus:border-forest'
export const labelCls = 'mb-1 block text-xs font-semibold text-slate-600'

export function linkTo(path: string) { return <Link to={path} className="text-forest hover:text-sale">{path}</Link> }
