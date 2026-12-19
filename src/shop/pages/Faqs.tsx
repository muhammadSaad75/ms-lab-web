// Kapra Corner — FAQs page (content managed in the admin dashboard).
import { ShopSection, SectionHeading, Breadcrumbs, Accordion } from '../../shop/ui'
import { useShopCollection } from '../useShopCollection'
import type { FaqItem } from '../../data/shop/types'

export default function Faqs() {
  const { data: faqs } = useShopCollection<FaqItem>('faqs', { limit: 200 })

  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['FAQs', '/shop/faqs/']]} />
      <SectionHeading page eyebrow="FAQ" title="Frequently asked questions" desc="Clear answers about shopping, delivery, sizes and returns at Kapra Corner." />
      <div className="mx-auto max-w-3xl">
        {faqs.length === 0 ? <p className="text-sm text-slate-500">No questions yet.</p> : (
          <Accordion items={faqs.map(f => ({ q: f.question, a: f.answer }))} />
        )}
      </div>
    </ShopSection>
  )
}
