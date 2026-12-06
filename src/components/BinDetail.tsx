import { useId, useState } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { Badge } from './Badge'
import { Button } from './Button'
import { OverlayHeader } from './OverlayHeader'
import { ProductIdentity } from './ProductIdentity'
import { StockCallout } from './StockCallout'
import { saveWarehouseProduct, warehouseProduct } from './inventoryCatalog'
import { movementDateFormatter, movementRows } from './inventoryHistory'
import { BIN_CAPACITY, inventoryBins, stockTone, type StockDelivery, type StockProduct } from './stockInventory'
import styles from './AddStockPanel.module.css'
import './InventoryInteractions.css'

export function BinDetail({ warehouse, binId, deliveries, onInventoryChange, onAddStock, onMove, onLog, onClose }: { warehouse: string; binId: string; deliveries: StockDelivery[]; onInventoryChange: () => void; onAddStock: (product: StockProduct) => void; onMove: (product: StockProduct) => void; onLog: () => void; onClose: () => void }) {
  const id = useId()
  const [error, setError] = useState(false)
  const bin = inventoryBins(deliveries, warehouse).find(item => item.id === binId)
  if (!bin) return null
  const product = warehouseProduct(warehouse, bin.product.stockId ?? bin.product.sku)
  const stock = bin.balances.get(product?.stockId ?? '') ?? 0
  const tone = stockTone(stock, product?.minimum ?? 0)
  const history = movementRows(deliveries, warehouse, '90 days', { shelf: binId.split('-')[0], bin: binId })
  const [shelf, level, slot] = binId.split('-')
  const isDefault = product?.defaultBin === binId
  const assigned = product ? { ...product, defaultBin: binId } : null

  return <AddStockDrawer titleId={id} isBusy={false} onClose={onClose}>{close => <>
    <OverlayHeader id={id} title={`Bin ${binId}`} description={`Shelf ${shelf} · Level ${level.slice(1)} · Slot ${slot.slice(1)}`} onClose={close} />
    <div className={`${styles.body} interaction-body`}>
      {product && <div className="interaction-panel interaction-bin-product"><ProductIdentity name={product.name} category={product.category} image={product.image} />
        <div className="interaction-inline"><span><strong>{stock}</strong><span className="interaction-muted"> / Min {product.minimum}</span></span><Badge tone={tone.tone}>{tone.label}</Badge></div></div>}
      <section className="interaction-panel interaction-stack"><div className="interaction-panel-header">Bin capacity <Badge>{Math.round(bin.used / BIN_CAPACITY * 100)}% full</Badge></div>
        <div className="interaction-split"><span><strong className="interaction-reading">{bin.used}</strong> / {BIN_CAPACITY} units</span><span className="interaction-muted">{bin.room} slots free</span></div>
        <div className="bin-detail-capacity" role="meter" aria-label="Bin capacity" aria-valuemin={0} aria-valuemax={BIN_CAPACITY} aria-valuenow={bin.used}>
          {Array.from({ length: BIN_CAPACITY }, (_, index) => <i key={index} data-filled={index < bin.used || undefined} />)}
        </div>
        <dl className="bin-detail-metrics">{[['On hand', stock], ['Other products', bin.used - stock], ['Incoming', 0], ['Minimum', product?.minimum ?? 0]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      {product && <div className="interaction-panel interaction-split interaction-tile"><div><strong>{isDefault ? 'Default bin' : 'Not the default bin'}</strong><p className="interaction-muted">New stock for this product goes to {product.defaultBin}.</p></div>
        {!isDefault && <Button onClick={() => { try { if (saveWarehouseProduct(warehouse, { ...product, defaultBin: binId, shelf })) { setError(false); onInventoryChange() } } catch { setError(true) } }}>Set as default bin</Button>}
      </div>}
      {bin.contents.length > 1 && <section className="interaction-panel"><div className="interaction-panel-header">Contents</div><dl className="interaction-details">{bin.contents.map(item => <div key={item.sku}><dt>{item.sku}</dt><dd>{item.quantity}</dd></div>)}</dl></section>}
      <section className="interaction-panel"><div className="interaction-panel-header">Recent movements · this bin <Button appearance="ghost" onClick={onLog}>View log</Button></div>
        {history.length ? <ul className="interaction-item-list bin-log">{history.slice(0, 3).map(row => <li key={row.id}>
          <Badge tone={row.type === 'Inbound' ? 'success' : row.type === 'Outbound' ? 'error' : 'neutral'}>{row.type}</Badge><strong>{row.quantity}</strong><span>{row.partner}</span><time className="interaction-muted" dateTime={row.date}>{movementDateFormatter.format(new Date(`${row.date}T00:00:00Z`))}</time>
        </li>)}</ul> : <p className="interaction-muted">No movements recorded for this bin.</p>}
      </section>
      {error && <StockCallout title="Default bin could not be saved">Try again.</StockCallout>}
    </div>
    <footer className={styles.footer}><span className={styles.footerHint}>Bin {binId}</span><Button size="medium" disabled={!assigned || stock === 0} onClick={() => { if (assigned) onMove(assigned) }}>Move</Button>
      <Button size="medium" hierarchy="primary" disabled={!assigned || !bin.room} onClick={() => { if (assigned) onAddStock(assigned) }}>Add stock</Button></footer>
  </>}</AddStockDrawer>
}
