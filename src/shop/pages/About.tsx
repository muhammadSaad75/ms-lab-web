// Kapra Corner — About Us page.
import { ShopSection, SectionHeading, Breadcrumbs } from '../../shop/ui'
import { Button } from '../../shop/ui'
import { Palette, Shirt, Truck, HeartHandshake, type LucideIcon } from 'lucide-react'

export default function About() {
  const values: [LucideIcon, string, string][] = [
    [Palette, 'Distinctive Design', 'Elegant, modern styling with a clear point of view — not generic fast fashion.'],
    [Shirt, 'Premium Fabric', 'Natural, breathable fabrics chosen for comfort and durability.'],
    [Truck, 'Reliable Delivery', 'Cash on Delivery and transparent delivery charges across Pakistan.'],
    [HeartHandshake, 'Customer First', 'Clear policies, responsive support and exchanges we stand behind.'],
  ]
  return (
    <ShopSection className="pt-10">
      <Breadcrumbs trail={[['Home', '/shop/'], ['About Us', '/shop/about/']]} />
      <SectionHeading page eyebrow="About Kapra Corner" title="Your style, your story." desc="Kapra Corner is an independent clothing brand built around premium, considered pieces for men, women and kids." />
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold text-charcoal">Our story</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">Kapra Corner was created to bring together elegant design and everyday practicality. We focus on timeless silhouettes, natural fabrics and honest prices, so you can dress with confidence for work, gatherings and everything in between.</p>
          <p className="mt-4 text-base leading-relaxed text-slate-600">We serve customers across Pakistan with Cash on Delivery, responsive support and policies that are clear before you buy.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to="/shop/products/">Shop the collection</Button>
            <Button to="/shop/contact/" variant="outline">Get in touch</Button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {values.map(([Icon, t, d]) => (
            <div key={t} className="rounded-2xl border border-[#D8D2C4] bg-white p-5">
              <Icon className="h-6 w-6 text-forest" aria-hidden />
              <h3 className="mt-3 font-semibold text-charcoal">{t}</h3>
              <p className="mt-1 text-sm text-slate-500">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </ShopSection>
  )
}
