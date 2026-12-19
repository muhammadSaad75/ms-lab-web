// Kapra Corner — Legal pages (shipping, returns, privacy, terms). Content is stored
// in the shop database and editable from the admin dashboard.
import { ShopSection, Breadcrumbs } from '../../shop/ui'
import { useShopCollection } from '../useShopCollection'
import type { PolicyDoc } from '../../data/shop/types'

const titles: Record<string, string> = {
  shipping: 'Shipping Policy',
  returns: 'Return and Refund Policy',
  privacy: 'Privacy Policy',
  terms: 'Terms and Conditions',
}

export default function Legal({ kind }: { kind: string }) {
  const { data: policies } = useShopCollection<PolicyDoc>('policies', { limit: 100 })
  const doc = policies.find(p => p.key === kind) ?? null

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], [titles[kind] ?? 'Legal', `/shop/${kind === 'returns' ? 'return-refund-policy' : kind === 'privacy' ? 'privacy-policy' : kind === 'terms' ? 'terms-conditions' : 'shipping-policy'}/`]]} />
      <h1 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">{doc?.title ?? titles[kind] ?? 'Legal'}</h1>
      <div className="prose shop-prose mt-6 max-w-3xl text-slate-600" dangerouslySetInnerHTML={{ __html: doc?.body ?? '<p>This policy is being updated. Please contact us for details.</p>' }} />
    </ShopSection>
  )
}
