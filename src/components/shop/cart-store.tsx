// Kapra Corner cart — client-side cart state persisted in sessionStorage (user
// transient state only; products/orders live in the shop database, not here).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CartLine } from './cart-types'
import { settings } from '../../data/shop/data'

interface CartContextValue {
  lines: CartLine[]
  count: number
  subtotal: number
  deliveryCharge: number
  total: number
  add: (product: CartLine['product'], quantity?: number, size?: string | null, colour?: string | null) => void
  setQty: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
}

const STORAGE_KEY = 'kapra-cart-v1'
const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as CartLine[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch { /* storage unavailable */ }
  }, [lines])

  const subtotal = lines.reduce((sum, l) => sum + l.product.salePrice! * l.quantity, 0)
  const deliveryCharge = lines.length === 0 || subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryCharge
  const count = lines.reduce((n, l) => n + l.quantity, 0)
  const total = subtotal + (lines.length === 0 ? 0 : deliveryCharge)

  const add = useCallback<CartContextValue['add']>((product, quantity = 1, size = null, colour = null) => {
    setLines(prev => {
      const key = `${product.id}|${size ?? ''}|${colour ?? ''}`
      const requested = Math.max(1, Math.min(quantity, Math.max(1, product.stock)))
      const existing = prev.find(l => l.key === key)
      if (existing) return prev.map(l => l.key === key ? { ...l, quantity: Math.min(l.quantity + requested, Math.max(1, product.stock)) } : l)
      return [...prev, { key, product, size, colour, quantity: requested }]
    })
  }, [])

  const setQty = useCallback((key: string, quantity: number) => {
    setLines(prev => prev.map(l => l.key === key ? { ...l, quantity: Math.max(0, Math.min(quantity, Math.max(1, l.product.stock))) } : l).filter(l => l.quantity > 0))
  }, [])

  const remove = useCallback((key: string) => setLines(prev => prev.filter(l => l.key !== key)), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo(() => ({ lines, count, subtotal, deliveryCharge, total, add, setQty, remove, clear }), [lines, count, subtotal, deliveryCharge, total, add, setQty, remove, clear])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
