import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Section } from './ui'
import type { DocBlock, DocSection } from '../data/privacy'

// Inline formatting in policy text: **bold** and [label](/internal-or-external-url)
function inline(text: string, k: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) {
      out.push(<strong key={`${k}-${i++}`} className="font-semibold text-white">{tok.slice(2, -2)}</strong>)
    } else {
      const link = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/)!
      const [, label, url] = link
      out.push(
        url.startsWith('http') || url.startsWith('mailto:')
          ? <a key={`${k}-${i++}`} href={url} {...(url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="text-brand2 underline underline-offset-4 hover:text-white">{label}</a>
          : <Link key={`${k}-${i++}`} to={url} className="text-brand2 underline underline-offset-4 hover:text-white">{label}</Link>,
      )
    }
    last = m.index + tok.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function DocBlocks({ blocks, idPrefix }: { blocks: DocBlock[]; idPrefix: string }) {
  return (
    <div className="space-y-4">
      {blocks.map((b, i) => {
        const k = `${idPrefix}-${i}`
        if ('p' in b) return <p key={k} className="leading-relaxed text-slate-400">{inline(b.p, k)}</p>
        if ('ul' in b) return <ul key={k} className="list-disc space-y-2 pl-6 leading-relaxed text-slate-400 marker:text-brand">{b.ul.map((li, j) => <li key={j}>{inline(li, `${k}-${j}`)}</li>)}</ul>
        if ('ol' in b) return <ol key={k} className="list-decimal space-y-2 pl-6 leading-relaxed text-slate-400 marker:text-brand">{b.ol.map((li, j) => <li key={j}>{inline(li, `${k}-${j}`)}</li>)}</ol>
        if ('table' in b) return (
          <div key={k} className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <thead><tr className="bg-card">{b.table.headers.map(h => <th key={h} scope="col" className="border-b border-line px-4 py-3 font-semibold text-white">{h}</th>)}</tr></thead>
              <tbody>{b.table.rows.map((r, j) => (
                <tr key={j} className="align-top">{r.map((c, ci) => <td key={ci} className="border-b border-line px-4 py-3 leading-relaxed text-slate-400 last:border-b-0 [&>strong]:text-white">{inline(c, `${k}-${j}-${ci}`)}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>
        )
        return <div key={k} role="note" className="rounded-2xl border border-brand/30 bg-brand/10 p-4 text-sm leading-relaxed text-slate-300">{inline(b.note, k)}</div>
      })}
    </div>
  )
}

function Toc({ sections }: { sections: DocSection[] }) {
  return (
    <ul className="space-y-1 text-sm">
      {sections.map(s => (
        <li key={s.id}>
          <a href={`#${s.id}`} className="block rounded-lg px-3 py-2 text-slate-400 transition hover:bg-white/5 hover:text-white focus-visible:bg-white/5 focus-visible:text-white">{s.heading}</a>
        </li>
      ))}
    </ul>
  )
}

// Shared document layout for the central policy and every app disclosure:
// breadcrumb, title, last-updated date, sticky table of contents (collapsible
// on mobile), and anchored sections. Content is plain (no scroll animations)
// so the prerendered legal text is readable before JS runs.
export default function PrivacyDoc({ title, updated, updatedLabel, crumbs, sections, headerExtra }: {
  title: string
  updated: string
  updatedLabel: string
  crumbs: [string, string][]
  sections: DocSection[]
  headerExtra?: ReactNode
}) {
  return (
    <Section>
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
          {crumbs.map(([name, to], i) => (
            <li key={to} className="flex items-center gap-1">
              {i < crumbs.length - 1
                ? <Link to={to} className="rounded px-1 py-0.5 hover:text-white">{name}</Link>
                : <span aria-current="page" className="px-1 py-0.5 text-slate-300">{name}</span>}
              {i < crumbs.length - 1 && <ChevronRight className="h-3.5 w-3.5" aria-hidden />}
            </li>
          ))}
        </ol>
      </nav>
      <div className="max-w-3xl">
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-slate-500">Last updated: <time dateTime={updated}>{updatedLabel}</time></p>
      </div>
      {headerExtra}
      <div className="mt-10 grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
        <aside className="lg:order-1">
          <details className="group rounded-2xl border border-line bg-card lg:hidden">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 font-medium text-white [&::-webkit-details-marker]:hidden">
              On this page<span aria-hidden className="text-xl text-brand2 transition group-open:rotate-45">+</span>
            </summary>
            <div className="px-2 pb-3"><Toc sections={sections} /></div>
          </details>
          <nav aria-label="On this page" className="sticky top-28 hidden lg:block">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">On this page</p>
            <Toc sections={sections} />
          </nav>
        </aside>
        <article className="min-w-0 max-w-3xl lg:order-2">
          {/* Sections with no blocks are TOC-only anchors (e.g. the app directory rendered in headerExtra) */}
          {sections.filter(s => s.blocks.length > 0).map(s => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-heading`} className="scroll-mt-28 border-t border-line py-10 first:border-t-0 first:pt-0">
              <h2 id={`${s.id}-heading`} className="mb-5 text-2xl font-semibold tracking-tight text-white">{s.heading}</h2>
              <DocBlocks blocks={s.blocks} idPrefix={s.id} />
            </section>
          ))}
        </article>
      </div>
    </Section>
  )
}
