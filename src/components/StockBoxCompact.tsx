import { StockBox } from './StockBox'
import { BIN_CAPACITY, type StockProduct } from './stockInventory'
import './StockBoxCompact.css'

type StockBoxCompactProps = { onHand: number; product?: StockProduct; variant?: 'carton' | 'product' }

export function StockBoxCompact({ onHand, product, variant = 'carton' }: StockBoxCompactProps) {
  if (variant === 'product' && product) {
    const filled = Math.max(0, Math.min(BIN_CAPACITY, onHand))
    return <span className="stock-product-model" data-category={product.category} role="img" aria-label={`Bin: ${filled} of ${BIN_CAPACITY} slots used`}>
      <span className="stock-product-model-image"><img src={product.image} alt="" aria-hidden="true" /></span>
      <span className="stock-product-model-slots" aria-hidden="true">{Array.from({ length: BIN_CAPACITY }, (_, index) => <i key={index} className={index < filled ? 'is-filled' : undefined} />)}</span>
    </span>
  }
  return <StockBox isCompact width={112} state="full" onHand={onHand} adding={0} className="stock-box-compact" />
}
