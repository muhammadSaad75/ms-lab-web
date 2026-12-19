// Cart line type
import type { ProductView } from '../../data/shop/types'

export interface CartLine {
  key: string
  product: ProductView
  size: string | null
  colour: string | null
  quantity: number
}
