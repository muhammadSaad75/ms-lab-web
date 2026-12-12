import { useParams } from 'react-router-dom'
import PrivacyDoc from '../components/PrivacyDoc'
import { privacyAppBySlug, privacyLastUpdated, privacyLastUpdatedLabel, type DocSection } from '../data/privacy'
import { site } from '../config/siteConfig'
import NotFound from './NotFound'

// Reusable per-app disclosure template (/privacy/:slug/). Every app registered
// in src/data/privacy.ts renders through this page — adding an app means
// adding its data, not a new page. Sections with no content are skipped, so
// future apps only fill in the fields that apply to them.
export default function AppPrivacy() {
  const app = privacyAppBySlug(useParams().slug ?? '')
  if (!app) return <NotFound />

  const sections: DocSection[] = [
    { id: 'overview', heading: `About ${app.name}`, blocks: app.purpose },
    { id: 'collected', heading: `Information ${app.name} collects`, blocks: app.collected },
    { id: 'stored-on-device', heading: 'Stored on your device', blocks: app.storedLocally },
    { id: 'sent-to-servers', heading: 'Sent to servers & third parties', blocks: app.transmitted },
    ...(app.sdks.length ? [{
      id: 'sdks', heading: 'Third-party services & SDKs',
      blocks: [{ table: { headers: ['Service', 'Provider', 'Purpose', 'Information involved'], rows: app.sdks.map(s => [s.name, s.provider, s.purpose, s.data]) } }] as DocSection['blocks'],
    }] : []),
    { id: 'advertising', heading: 'Advertising', blocks: app.advertising },
    { id: 'analytics', heading: 'Analytics', blocks: app.analytics },
    { id: 'sharing', heading: 'Information sharing', blocks: app.sharing },
    { id: 'retention', heading: 'Retention & deletion', blocks: app.retention },
    { id: 'deleting-your-data', heading: `Deleting your ${app.name} data`, blocks: app.deletion },
    { id: 'children', heading: "Children's privacy", blocks: app.children },
    {
      id: 'company-policy', heading: 'MS Labs company policy & your rights',
      blocks: [
        { p: `This page covers the practices specific to ${app.name}. Our company-wide [MS Labs Privacy Policy](/privacy/) covers enquiries, this website, security, international transfers, your privacy rights (including access, correction and deletion requests) and how we announce changes.` },
        { p: `For privacy questions about ${app.name}, contact MS Labs at [${site.email}](mailto:${site.email}).` },
      ],
    },
  ]

  const headerExtra = (
    <dl className="mt-8 grid max-w-3xl gap-x-8 gap-y-3 rounded-2xl border border-line bg-card p-5 sm:grid-cols-2 sm:p-6" aria-label={`${app.name} at a glance`}>
      {app.facts.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-slate-200">{value}</dd>
        </div>
      ))}
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-widest text-slate-500">Platforms</dt>
        <dd className="mt-1 text-sm leading-relaxed text-slate-200">{app.platforms.join(', ')}</dd>
      </div>
    </dl>
  )

  return (
    <PrivacyDoc
      title={`${app.name} Privacy Policy`}
      updated={privacyLastUpdated}
      updatedLabel={privacyLastUpdatedLabel}
      crumbs={[['Home', '/'], ['Privacy Policy', '/privacy/'], [`${app.name} Privacy`, `/privacy/${app.slug}/`]]}
      sections={sections}
      headerExtra={headerExtra}
    />
  )
}
