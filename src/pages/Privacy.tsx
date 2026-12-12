import { Link } from 'react-router-dom'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import PrivacyDoc from '../components/PrivacyDoc'
import { companyPrivacySections, privacyApps, privacyLastUpdated, privacyLastUpdatedLabel, privacyPath } from '../data/privacy'
import { site } from '../config/siteConfig'

// Central MS Labs Privacy Policy (/privacy/). App-specific practices live in
// the per-app disclosures registered in src/data/privacy.ts and listed below.
export default function Privacy() {
  const appsSection = { id: 'applications', heading: 'Application privacy disclosures', blocks: [] as never[] }
  const headerExtra = (
    <section id="applications" aria-labelledby="applications-heading" className="mt-10 max-w-3xl scroll-mt-28">
      <h2 id="applications-heading" className="flex items-center gap-2 text-lg font-semibold text-white">
        <ShieldCheck className="h-5 w-5 text-brand2" aria-hidden />Application privacy disclosures
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Each MS Labs app has its own disclosure describing exactly what it collects, what stays on your device, what it sends to servers, and how to delete your data. Start there for app-specific questions:
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {privacyApps.map(a => (
          <li key={a.slug}>
            <Link to={privacyPath(a.slug)} className="group block h-full rounded-2xl border border-line bg-card p-5 transition-colors hover:border-brand/50">
              <span className="flex items-center justify-between gap-2 font-semibold text-white">
                {a.name} Privacy <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-brand2" aria-hidden />
              </span>
              <span className="mt-1 block text-sm text-slate-400">{a.facts.find(([l]) => l === 'Application')?.[1] ?? a.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-slate-500">New MS Labs apps are added to this list as they launch. Questions about any app: <a href={`mailto:${site.email}`} className="text-brand2 underline underline-offset-4 hover:text-white">{site.email}</a>.</p>
    </section>
  )
  return (
    <PrivacyDoc
      title="Privacy Policy"
      updated={privacyLastUpdated}
      updatedLabel={privacyLastUpdatedLabel}
      crumbs={[['Home', '/'], ['Privacy Policy', '/privacy/']]}
      sections={[appsSection, ...companyPrivacySections]}
      headerExtra={headerExtra}
    />
  )
}
