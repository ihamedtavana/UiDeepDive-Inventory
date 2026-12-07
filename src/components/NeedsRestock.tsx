import { useState } from 'react'
import addIcon from '../assets/top0_imgLeadingIcon.svg'
import { useListPreview } from './useListPreview'
import { Badge } from './Badge'
import { Button } from './Button'
import { EmptyState } from './EmptyState'
import { ProductIdentity } from './ProductIdentity'
import { SectionCardTitle } from './SectionCardTitle'
import { productSummary, RESTOCK_PRODUCTS, stockCount, stockTone, type StockDelivery, type StockProduct } from './stockInventory'
import packageSearch from '../assets/wh4_imgPackageSearch.svg'
import { warehouseProduct, warehouseProducts } from './inventoryCatalog'

type NeedsRestockProps = {
  limit?: number
  warehouse: string
  deliveries: StockDelivery[]
  onAddStock: (product: StockProduct) => void
}

export function NeedsRestock({ limit = Infinity, warehouse, deliveries, onAddStock }: NeedsRestockProps) {
  const [isShowingAll, setIsShowingAll] = useState(false)
  const rows = RESTOCK_PRODUCTS.flatMap(seed => {
    const record = warehouseProduct(warehouse, seed.sku)
    if (!record) return []
    const product = record.name === seed.name && record.sku === seed.sku ? { ...seed, ...record, image: seed.image } : record
    const onHand = stockCount(deliveries, product.stockId, warehouse)
    return [{ product, onHand, status: stockTone(onHand, product.minimum) }]
  })
  const featured = new Set(RESTOCK_PRODUCTS.map(product => product.sku))
  const additionalRows = warehouseProducts(warehouse).flatMap(product => {
    if (featured.has(product.stockId) || product.isActive === false) return []
    const onHand = stockCount(deliveries, product.stockId, warehouse)
    return onHand < product.minimum ? [{ product, onHand, status: stockTone(onHand, product.minimum) }] : []
  })
  const { out, low } = productSummary(deliveries, warehouse)

  const restockRows = out + low ? (isShowingAll || limit !== Infinity || !rows.length ? [...rows, ...additionalRows] : rows) : []
  const preview = useListPreview(restockRows, limit, 'restock items')
  return <section className={limit === Infinity ? 'needs-restock' : 'needs-restock section-card'}>
    <SectionCardTitle icon={packageSearch} action={<><Badge tone="error">{out} Out</Badge><Badge tone="warning">{low} Low</Badge>{limit === Infinity && restockRows.length > 0 && <Button hierarchy="primary" appearance="ghost" className="accent-action" aria-expanded={isShowingAll} aria-controls={preview.listId} onClick={() => setIsShowingAll(value => !value)}>{isShowingAll ? 'Show less' : 'Show All'}</Button>}</>}>Needs Restock</SectionCardTitle>
    <div className="table-wrap">
      <table className="data-table restock-table">
        <colgroup><col /><col /><col /><col /><col /></colgroup>
        <thead><tr><th scope="col">Product</th><th scope="col">SKU &amp; Bin</th><th scope="col">Stock</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
        <tbody id={preview.listId}>{preview.items.map(({ product, onHand, status }) => <tr key={product.sku}>
          <td><ProductIdentity name={product.name} category={product.category} image={product.image} /></td>
          <td data-label="SKU &amp; Bin"><strong>{product.sku}</strong><span className="table-secondary">{product.defaultBin}</span></td>
          <td data-label="Stock"><strong>{onHand}</strong><span className="table-muted"> / Min {product.minimum}</span></td>
          <td><Badge tone={status.tone}>{status.label}</Badge></td>
          <td><Button className="table-action" leadingIcon={addIcon} aria-haspopup="dialog" onClick={() => onAddStock(product)}>Add stock</Button></td>
        </tr>)}</tbody>
      </table>
      {!restockRows.length && <EmptyState illustration="all-good" title="Everything is stocked" description="No products need restocking right now." />}
      {preview.toggle}
    </div>
  </section>
}
