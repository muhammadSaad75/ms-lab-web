// Kapra Corner — AI-Powered Virtual Clothing Color Changer.
// Upload a clothing image, pick a color, and get a realistic recolored preview.
import { useState, useCallback, useRef } from 'react'
import { Upload, RotateCcw, Download, RefreshCw, Loader2, X, Sparkles, Image as ImageIcon, EyeOff, Palette } from 'lucide-react'
import { Button } from '../../shop/ui'

const PREDEFINED_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Red', hex: '#C7473A' },
  { name: 'Blue', hex: '#1E3A8A' },
  { name: 'Green', hex: '#263C32' },
  { name: 'Pink', hex: '#E91E63' },
  { name: 'Beige', hex: '#F2EFE7' },
  { name: 'Brown', hex: '#7B3F00' },
  { name: 'Grey', hex: '#757575' },
  { name: 'Navy', hex: '#0F172A' },
  { name: 'Cream', hex: '#FFF8E7' },
  { name: 'Charcoal', hex: '#242424' },
] as const

type ColorChangeStatus = 'idle' | 'processing' | 'success' | 'error'

interface AIColorChangerProps {
  productImage?: string
  className?: string
  onColorChange?: (hex: string, url: string) => void
}

export function AIColorChanger({ productImage, className, onColorChange }: AIColorChangerProps) {
  const [status, setStatus] = useState<ColorChangeStatus>('idle')
  const [sourceImage, setSourceImage] = useState<string | null>(null)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<typeof PREDEFINED_COLORS[number]>(PREDEFINED_COLORS[2])
  const [customHex, setCustomHex] = useState('#C7473A')
  const [error, setError] = useState<string | null>(null)
  const [isCustom, setIsCustom] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const FALLBACK_SVG = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjREQ4RDJCIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGR5PSIuMWVtIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjRkZGIiBmb250LXNpemU9IjE0Ij5Ob20gaW1hZ2U8L3RleHQ+PC9zdmc+'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be smaller than 10 MB.')
      return
    }
    setError(null)
    setStatus('idle')
    setResultImage(null)
    setSourceImage(URL.createObjectURL(file))
  }, [])

  const handleColorSelect = (color: typeof PREDEFINED_COLORS[number]) => {
    setSelectedColor(color)
    setCustomHex(color.hex)
    setIsCustom(false)
    setError(null)
    setResultImage(null)
  }

  const handleCustomHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      setCustomHex(val)
      setIsCustom(true)
      setError(null)
    }
  }

  const handleChangeColor = useCallback(async () => {
    if (!sourceImage) return
    const hex = isCustom ? customHex : selectedColor.hex
    setStatus('processing')
    setError(null)

    try {
      const res = await fetch('/api/ai/color-change', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          image_url: sourceImage,
          color_hex: hex,
          color_name: isCustom ? 'custom' : selectedColor.name,
          garment: 'clothing',
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to change color. Please try again.')
        setStatus('error')
        return
      }

      setResultImage(data.image_url)
      setStatus('success')
      onColorChange?.(hex, data.image_url)
    } catch {
      setError('Network error. Please try again.')
      setStatus('error')
    }
  }, [sourceImage, isCustom, customHex, selectedColor])

  const handleReset = () => {
    setStatus('idle')
    setResultImage(null)
    setError(null)
    setSelectedColor(PREDEFINED_COLORS[2])
    setCustomHex('#C7473A')
    setIsCustom(false)
  }

  const handleDownload = () => {
    if (!resultImage) return
    const link = document.createElement('a')
    link.href = resultImage
    link.download = `kapra-color-changed-${selectedColor.name.toLowerCase()}.jpg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const imageToUse = productImage || sourceImage

  return (
    <section className={`mb-16 ${className ?? ''}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-sale">AI Color Changer</p>
          <h2 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">Preview Any Colour</h2>
          <p className="mt-4 text-base text-slate-600">Upload a clothing image and see it recolored instantly. Fabric texture, folds, and lighting are preserved.</p>
        </div>

        <div className="rounded-2xl border border-[#D8D2C4] bg-white p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border-2 border-dashed border-[#D8D2C4] bg-[#F9F8F4] p-8 text-center hover:border-forest transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <input type="file" ref={fileInputRef} accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={handleFileChange} />
                <Upload className="mx-auto h-10 w-10 text-forest mb-3" aria-hidden />
                <p className="text-sm font-medium text-charcoal">Upload clothing image</p>
                <p className="mt-1 text-xs text-slate-500">JPG, PNG, WEBP · up to 10 MB</p>
                {sourceImage && (
                  <button type="button" onClick={() => { setSourceImage(null); setResultImage(null); setStatus('idle') }} className="mt-3 text-xs text-sale underline underline-offset-2 hover:text-charcoal">Remove image</button>
                )}
              </div>

              {sourceImage && (
                <div className="rounded-xl border border-[#D8D2C4] bg-[#F9F8F4] p-5">
                  <p className="mb-3 text-sm font-semibold text-charcoal">Select colour</p>
                  <div className="grid grid-cols-4 gap-2 mb-4">
                    {PREDEFINED_COLORS.map(color => (
                      <button
                        key={color.hex}
                        type="button"
                        onClick={() => handleColorSelect(color)}
                        aria-pressed={selectedColor.hex === color.hex && !isCustom}
                        className={`h-10 rounded-full border-2 transition-colors ${selectedColor.hex === color.hex && !isCustom ? 'border-forest ring-2 ring-forest' : 'border-transparent hover:border-[#D8D2C4]'}`} style={{ backgroundColor: color.hex }}
                        aria-label={color.name}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => { setIsCustom(true); setSelectedColor(PREDEFINED_COLORS[0]); setError(null); setResultImage(null) }}
                      className={`h-10 rounded-full border-2 transition-colors ${isCustom ? 'border-forest ring-2 ring-forest' : 'border-transparent hover:border-[#D8D2C4]'}`} aria-label="Custom HEX"
                    >
                      <input
                        type="text"
                        value={customHex}
                        onChange={handleCustomHexChange}
                        className="absolute inset-0 w-full h-full bg-transparent text-xs text-center text-charcoal caret-charcoal focus:outline-none"
                        placeholder="#"
                        maxLength={7}
                      />
                    </button>
                  </div>
                  {isCustom && (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold text-slate-400">HEX:</span>
                      <input type="text" value={customHex} onChange={handleCustomHexChange} className="flex-1 rounded border border-[#D8D2C4] bg-white px-2 py-1.5 text-xs text-charcoal focus:border-forest focus:outline-none" maxLength={7} />
                    </div>
                  )}
                  <Button variant="forest" onClick={handleChangeColor} disabled={status === 'processing'} className="w-full">
                    {status === 'processing' ? (
                      <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Changing colour...</>
                    ) : (
                      <><Sparkles className="h-4 w-4" aria-hidden /> Change Colour</>
                    )}
                  </Button>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-sale/30 bg-sale/10 p-4 text-sm text-sale">
                  <X className="h-4 w-4 mr-2" aria-hidden /> {error}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#D8D2C4] bg-[#F9F8F4] p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Original</p>
                  <div className="aspect-[4/5] rounded-lg overflow-hidden bg-[#D8D2C4] flex items-center justify-center">
                    {imageToUse ? (
                      <img src={imageToUse} alt="Original clothing" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_SVG } } />
                    ) : (
                      <div className="text-center py-10"><ImageIcon className="mx-auto h-8 w-8 text-slate-300 mb-2" aria-hidden /><p className="text-sm text-slate-500">Upload an image to begin</p></div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#D8D2C4] bg-[#F9F8F4] p-4 relative">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Recoloured</p>
                  {status === 'processing' && (
                    <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center z-10">
                      <div className="flex flex-col items-center gap-2"><Loader2 className="h-5 w-5 animate-spin text-cream" aria-hidden /><p className="text-xs font-medium text-cream">AI is recolouring…</p></div>
                    </div>
                  )}
                  <div className="aspect-[4/5] rounded-lg overflow-hidden bg-[#D8D2C4] flex items-center justify-center relative z-0">
                    {resultImage ? (
                      <img src={resultImage} alt="Recoloured clothing" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center py-10"><EyeOff className="mx-auto h-8 w-8 text-slate-300 mb-2" aria-hidden /><p className="text-sm text-slate-500">Select a colour and change</p></div>
                    )}
                  </div>
                  <div className="absolute top-3 right-3 flex gap-2">
                    {resultImage && (
                      <Button variant="ghost" onClick={handleDownload} className="h-9 w-auto px-3 text-[11px]">
                        <Download className="h-3.5 w-3.5 mr-1" aria-hidden /> Download
                      </Button>
                    )}
                    {sourceImage && (
                      <Button variant="ghost" onClick={handleReset} className="h-9 w-auto px-3 text-[11px]">
                        <RotateCcw className="h-3.5 w-3.5 mr-1" aria-hidden /> Reset
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {sourceImage && resultImage && (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleReset} className="flex-1">
                    <RefreshCw className="h-4 w-4 mr-2" aria-hidden /> Reset
                  </Button>
                  <Button variant="sale" onClick={handleDownload} className="flex-1">
                    <Download className="h-4 w-4 mr-2" aria-hidden /> Download image
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 rounded-xl border border-[#D8D2C4] bg-[#F9F8F4] p-8 text-center">
          <h3 className="mb-3 text-xl font-semibold text-charcoal">How it works</h3>
          <div className="flex flex-col sm:flex-row gap-8 justify-center items-center text-sm text-slate-600">
            <div className="flex items-center gap-3">
              <div className="bg-forest text-cream rounded-full p-2 text-[10px]">1</div>
              <span>Upload a clothing photo (JPG, PNG, WEBP)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-forest text-cream rounded-full p-2 text-[10px]">2</div>
              <span>Pick a colour from the palette or enter a HEX code</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-forest text-cream rounded-full p-2 text-[10px]">3</div>
              <span>AI recolours the garment while keeping folds, texture &amp; lighting</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
