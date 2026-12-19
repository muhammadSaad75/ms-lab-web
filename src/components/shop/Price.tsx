// Kapra Corner price display: strikethrough old price, prominent new price, no invalid discount.
import { formatMoney, type ProductView } from '../../data/shop/types'

export function Price({ product, className = '' }: { product: ProductView; className?: string }) {
  const onSale = product.saleActive && product.discountPercent > 0
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-2 ${className}`}>
      {onSale && <span className="text-sm text-slate-500 line-through">{formatMoney(product.originalPrice)}</span>}
      <span className={onSale ? 'text-xl font-semibold text-forest' : 'text-xl font-semibold text-charcoal'}>
        {formatMoney(onSale ? product.salePrice! : product.originalPrice)}
      </span>
      {onSale && <span className="rounded-full bg-sale px-2 py-0.5 text-xs font-semibold text-white">{product.discountPercent}% OFF · Save {formatMoney(product.savings)}</span>}
    </span>
  )
}
