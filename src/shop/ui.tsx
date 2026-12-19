// Kapra Corner — shared shop UI primitives (light, premium, cream/forest/charcoal theme).
import { Link } from 'react-router-dom'
import { useState, type ReactNode, type MouseEventHandler } from 'react'

const variants = {
  forest: 'bg-forest text-cream hover:bg-sale',
  cream: 'bg-cream text-charcoal hover:bg-white',
  sale: 'bg-sale text-white hover:bg-charcoal',
  outline: 'border border-forest text-forest hover:bg-forest hover:text-cream',
  ghost: 'text-forest hover:bg-forest/10',
} as const

type Variant = keyof typeof variants

export function Button({ to, href, variant = 'forest', children, className = '', type = 'button', onClick, disabled }: { to?: string; href?: string; variant?: Variant; children: ReactNode; className?: string; type?: 'submit' | 'button'; onClick?: MouseEventHandler<HTMLButtonElement>; disabled?: boolean }) {
  const c = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition active:scale-95 ${variants[variant]} ${className}`
  if (to) return <Link to={to} className={c}>{children}</Link>
  if (href) {
    const ext = href.startsWith('http')
    return <a href={href} className={c} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
  }
  return <button type={type} className={c} onClick={onClick} disabled={disabled}>{children}</button>
}

export function ShopSection({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 ${className}`}>{children}</section>
}

export function SectionHeading({ eyebrow, title, desc, center, page }: { eyebrow?: string; title: string; desc?: string; center?: boolean; page?: boolean }) {
  const H = page ? 'h1' : 'h2'
  const body = (
    <>
      {eyebrow && <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-sale">{eyebrow}</p>}
      <H className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">{title}</H>
      {desc && <p className={`mt-4 text-base text-slate-600 ${center ? 'mx-auto max-w-2xl' : ''}`}>{desc}</p>}
    </>
  )
  return <div className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>{body}</div>
}

export function Badge({ children, color = 'forest' }: { children: ReactNode; color?: 'forest' | 'sale' | 'charcoal' | 'cream' }) {
  const c = color === 'forest' ? 'bg-forest text-cream' : color === 'sale' ? 'bg-sale text-white' : color === 'charcoal' ? 'bg-charcoal text-cream' : 'bg-forest/10 text-forest'
  return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${c}`}>{children}</span>
}

export function StarRating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="flex items-center gap-1 text-xs" aria-label={`Rated ${value} out of 5${count ? ` by ${count} customers` : ''}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={`h-3.5 w-3.5 ${i < Math.round(value) ? 'fill-sale text-sale' : 'fill-[#D8D2C4] text-[#D8D2C4]'}`} aria-hidden><path d="M10 1.5l2.6 5.3 5.9.85-4.25 4.14 1 5.87L10 14.9 4.75 17.7l1-5.87L1.5 7.65l5.9-.85z" /></svg>
      ))}
      {count && <span className="ml-1 text-slate-500">({count})</span>}
    </span>
  )
}

export function Breadcrumbs({ trail }: { trail: [string, string][] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        {trail.map(([name, to], i) => (
          <li key={to} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i === trail.length - 1 ? <span className="font-medium text-charcoal">{name}</span> : <Link to={to} className="hover:text-forest">{name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-[#D8D2C4] rounded-2xl border border-[#D8D2C4] bg-white">
      {items.map((item, i) => (
        <div key={i}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 p-5 text-left">
            <span className="font-medium text-charcoal">{item.q}</span>
            <span aria-hidden className={`shrink-0 text-forest transition-transform ${open === i ? 'rotate-45' : ''}`}>+</span>
          </button>
          {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{item.a}</p>}
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ title, desc, children }: { title: string; desc: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#D8D2C4] bg-white p-10 text-center">
      <p className="text-lg font-semibold text-charcoal">{title}</p>
      <p className="mt-2 text-sm text-slate-500">{desc}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
