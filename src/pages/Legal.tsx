import { Section } from '../components/ui'
import { site } from '../config/siteConfig'
// The privacy policy now lives in pages/Privacy.tsx (central MS Labs policy)
// with per-app disclosures in pages/AppPrivacy.tsx. This page serves Terms only.
export default function Legal({ kind }: { kind: 'terms' }) {
  void kind
  const ps = ['Content on this site is provided for general information about MS Labs.', 'Project scope, pricing and delivery are agreed in writing with each client before work starts.', 'We may update this site and these terms from time to time.', `Questions? Contact us at ${site.email}.`]
  return <Section className="max-w-3xl"><h1 className="text-4xl font-semibold text-white">Terms of Service</h1><p className="mt-2 text-xs text-slate-500">Starter text — have it reviewed before relying on it.</p><div className="mt-8 space-y-4 text-slate-400">{ps.map(p => <p key={p}>{p}</p>)}</div></Section>
}
