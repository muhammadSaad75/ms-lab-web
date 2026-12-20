// Kapra Corner — Free Image Upload (no AI API, no cost).
// Upload an image from your PC, preview it, and save as a data URL.
import { useState, useCallback, useRef } from 'react'
import { Upload, Image as ImageIcon, X, Loader2 } from 'lucide-react'
import { Button } from '../../shop/ui'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_MB = 10

interface ImageUploadProps {
  productId?: string
  onImageAdded?: (dataUrl: string) => void
  className?: string
}

export function ImageUpload({ productId, onImageAdded, className }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Image must be smaller than ${MAX_SIZE_MB} MB.`)
      return
    }
    setError(null)
    setPreview(URL.createObjectURL(file))
  }, [])

  const handleSave = useCallback(async () => {
    if (!preview || !productId || !onImageAdded) return
    setUploading(true)
    setError(null)

    try {
      const img = new Image()
      img.src = preview
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = reject
      })

      const canvas = document.createElement('canvas')
      const maxDim = 1200
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height)
        width *= scale
        height *= scale
      }
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Could not create canvas context')
      ctx.drawImage(img, 0, 0, width, height)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85)

      onImageAdded(dataUrl)
      setPreview(null)
      setUploading(false)
    } catch {
      setError('Failed to process image. Please try again.')
      setUploading(false)
    }
  }, [preview, productId, onImageAdded])

  const handleRemove = () => {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setError(null)
  }

  return (
    <div className={`rounded-xl border border-[#D8D2C4] bg-white p-6 sm:p-8 ${className ?? ''}`}>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-charcoal">Upload Image from PC</h3>
        <p className="text-xs text-slate-500">Free · JPG, PNG, WEBP · up to 10 MB</p>
      </div>

      <div className="rounded-xl border-2 border-dashed border-[#D8D2C4] bg-[#F9F8F4] p-8 text-center hover:border-forest transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
        <input type="file" ref={fileInputRef} accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={handleFileChange} />
        <Upload className="mx-auto h-10 w-10 text-forest mb-3" aria-hidden />
        <p className="text-sm font-medium text-charcoal">Choose image</p>
        {preview && (
          <button type="button" onClick={handleRemove} className="mt-3 text-xs text-sale underline underline-offset-2 hover:text-charcoal">Remove</button>
        )}
      </div>

      {preview && (
        <div className="mt-6 rounded-xl overflow-hidden border border-[#D8D2C4] bg-[#D8D2C4]">
          <img src={preview} alt="Upload preview" className="w-full h-auto max-h-64 object-cover" />
          <div className="flex justify-between items-center p-3 bg-white border-t border-[#D8D2C4]">
            <span className="text-xs text-slate-500">Ready to save</span>
            <Button variant="forest" onClick={handleSave} disabled={uploading} className="h-9 px-4 text-[11px]">
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" aria-hidden />
                  Saving...
                </>
              ) : (
                <>
                  <ImageIcon className="h-3.5 w-3.5 mr-1" aria-hidden />
                  Save to product
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-sale/30 bg-sale/10 p-4 text-sm text-sale">
          <X className="h-4 w-4 mr-2" aria-hidden /> {error}
        </div>
      )}
    </div>
  )
}
