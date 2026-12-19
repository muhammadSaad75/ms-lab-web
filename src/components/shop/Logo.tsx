// Kapra Corner — brand logo (SVG mark + wordmark). Independent of MS Labs branding.
export default function Logo({ dark = false, className = '', compact = false }: { dark?: boolean; className?: string; compact?: boolean }) {
  const ink = dark ? '#F2EFE7' : '#242424'
  const accent = '#C7473A'
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Kapra Corner">
      <svg viewBox="0 0 40 40" width="34" height="34" role="img" aria-hidden className="shrink-0">
        <rect width="40" height="40" rx="10" fill="#263C32" />
        <path d="M8 26c4-10 10-16 14-16s8 4 8 12c0 6-4 10-10 10-3 0-5-1-7-2" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M18 30c3 1.6 7 1.6 10 0" fill="none" stroke="#F2EFE7" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.15rem] font-bold tracking-[0.02em]" style={{ color: ink }}>
            KAPRA <span style={{ color: accent }}>CORNER</span>
          </span>
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.22em]" style={{ color: dark ? '#B9C2BC' : '#5B625D' }}>
            Your Style. Your Story.
          </span>
        </span>
      )}
    </span>
  )
}
