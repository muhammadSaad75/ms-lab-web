// Kapra Corner — smooth continuous announcement marquee with pause on hover and reduced-motion support.
import type { MarqueeMessage } from '../../data/shop/types'
import { motion } from 'framer-motion'

export default function Marquee({ messages }: { messages: MarqueeMessage[] }) {
  const enabled = messages.filter(m => m.enabled)
  if (enabled.length === 0) return null
  // Duplicate so the loop is seamless even if the array is short
  const items = [...enabled, ...enabled]
  return (
    <div className="kapra-marquee relative overflow-hidden select-none" style={{ backgroundColor: '#263C32', color: '#F2EFE7' }} aria-label="Announcements">
      <div className="kapra-marquee-track py-2">
        {items.map((m, i) => (
          <span key={i} className="inline-flex items-center gap-3 whitespace-nowrap pr-8" style={{ backgroundColor: m.background, color: m.color }}>
            <span className="mx-3 text-[11px] font-semibold uppercase tracking-[0.18em]">
              {m.text}
            </span>
            {i < enabled.length && <span aria-hidden className="h-1 w-1 rounded-full bg-current opacity-50" />}
          </span>
        ))}
      </div>
    </div>
  )
}
