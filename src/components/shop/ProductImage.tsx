// Kapra Corner product image. Images are stored as swatch keys (SVG assets in
// public/shop/images) or URLs. On load failure, renders a branded fallback.
import { useState } from 'react'
import { ImagePlus } from 'lucide-react'

const swatchUrl = (key: string) => `/shop/images/${key}.svg`

export function ProductImage({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-forest p-6 text-center text-cream ${className}`} role="img" aria-label={alt}>
        <ImagePlus className="h-8 w-8 opacity-60" aria-hidden />
        <span className="text-xs font-medium uppercase tracking-widest opacity-80">Product image</span>
      </div>
    )
  }
  return (
    <img
      src={src.startsWith('data:') ? src : src.startsWith('/') ? src : swatchUrl(src)}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${className}`}
      onError={() => setFailed(true)}
    />
  )
}
