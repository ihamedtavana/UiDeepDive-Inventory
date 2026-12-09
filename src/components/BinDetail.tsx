import { useId, useState } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { Badge } from './Badge'
import { Button } from './Button'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { OverlayHeader } from './OverlayHeader'
import { ProductIdentity } from './ProductIdentity'
import { SectionCardTitle } from './SectionCardTitle'
import { StockCallout } from './StockCallout'
import { saveWarehouseProduct, warehouseProduct } from './inventoryCatalog'
import { movementDateFormatter, movementRows } from './inventoryHistory'
import { BIN_CAPACITY, incomingStock, inventoryBins, stockTone, type StockDelivery, type StockProduct } from './stockInventory'
import checkIcon from '../assets/movement-submit.svg'
import closeIcon from '../assets/overlay-close.svg'
import moveIcon from '../assets/bin-detail-move.svg'
import movementsIcon from '../assets/bin-detail-movements.svg'
import packageIcon from '../assets/imgPackage.svg'
import plusIcon from '../assets/movement-another.svg'
import starIcon from '../assets/bin-detail-star.svg'
import drawer from './AddStockPanel.module.css'
import styles from './BinDetail.module.css'
import './InventoryInteractions.css'

type Props = {
  warehouse: string
  binId: string
  deliveries: StockDelivery[]
  onInventoryChange: () => void
  onAddStock: (product: StockProduct) => void
  onMove: (product: StockProduct) => void
  onLog: () => void
  onClose: () => void
}

export function BinDetail({ warehouse, binId, deliveries, onInventoryChange, onAddStock, onMove, onLog, onClose }: Props) {
  const titleId = useId()
  const [hasSaveError, setHasSaveError] = useState(false)
  const [shelf] = binId.split('-')
  const currentBin = inventoryBins(deliveries, warehouse, shelf).find(item => item.id === binId)
  const [demo, resetDemo] = useDemoScenario('Bin details', 'Empty bin|No recent movements|Default bin save failed', { scope: titleId, isVisible: Boolean(currentBin) })
  if (!currentBin) return null
  const bin = demo === 'Empty bin' ? { ...currentBin, used: 0, room: BIN_CAPACITY, contents: [], balances: new Map<string, number>() } : currentBin

  const product = warehouseProduct(warehouse, bin.product.stockId ?? bin.product.sku)
  const stock = bin.balances.get(product?.stockId ?? '') ?? 0
  const minimum = product?.minimum ?? 0
  const tone = stockTone(stock, minimum)
  const history = demo === 'No recent movements' ? [] : movementRows(deliveries, warehouse, '90 days', { shelf, bin: binId })
  const isDefault = product?.defaultBin === binId
  const assigned = product ? { ...product, defaultBin: binId } : null
  const incoming = product && isDefault
    ? incomingStock(product, deliveries.filter(delivery => delivery.warehouse === warehouse && delivery.sku === product.stockId).flatMap(delivery => delivery.allocations))
    : 0
  const metrics = [
    { label: 'On hand', value: stock, marker: 'on-hand' },
    { label: 'Other products', value: bin.used - stock, marker: 'other' },
    { label: 'Incoming', value: incoming > 0 ? `+${incoming}` : 0, marker: 'incoming' },
    { label: 'Minimum', value: minimum },
  ]

  function setDefaultBin() {
    if (demo) { resetDemo(); return }
    if (!product) return
    try {
      if (saveWarehouseProduct(warehouse, { ...product, defaultBin: binId, shelf })) {
        setHasSaveError(false)
        onInventoryChange()
      }
    } catch {
      setHasSaveError(true)
    }
  }

  return <AddStockDrawer className={styles.panel} titleId={titleId} isBusy={false} onClose={onClose}>{close => <>
    <OverlayHeader id={titleId} title={`Bin ${binId}`} closeIcon={closeIcon} onClose={close} />
    <div className={`${drawer.body} ${styles.body}`}>
      {product && <div className={`${drawer.product} ${styles.product}`}>
        <ProductIdentity name={product.name} category={product.category} image={product.image} />
        <span className={`${drawer.productStock} ${styles.stock}`}><strong>{stock}</strong><span className={drawer.muted}>/ Min {minimum}</span></span>
        <Badge tone={tone.tone}>{tone.label}</Badge>
      </div>}

      <section className={`${drawer.card} ${styles.card}`}>
        <SectionCardTitle icon={packageIcon} variant="compact" action={<Badge>{Math.round(bin.used / BIN_CAPACITY * 100)}% full</Badge>}>Bin capacity</SectionCardTitle>
        <div className={styles.capacityReading}>
          <strong>{bin.used}</strong>
          <span>/ {BIN_CAPACITY} units</span>
          <span>{bin.room} slots free</span>
        </div>
        <div className={styles.capacitySlots} role="meter" aria-label="Bin capacity" aria-valuemin={0} aria-valuemax={BIN_CAPACITY} aria-valuenow={Math.min(bin.used, BIN_CAPACITY)} aria-valuetext={`${bin.used} of ${BIN_CAPACITY} units`}>
          {Array.from({ length: BIN_CAPACITY }, (_, index) => {
            const state = index < stock ? 'on-hand' : index < bin.used ? 'other' : index < bin.used + incoming ? 'incoming' : undefined
            return <span key={index} data-slot={state} />
          })}
        </div>
        <dl className={styles.metrics}>
          {metrics.map(({ label, value, marker }) => <div key={label}>
            <dt>{marker && <span data-slot={marker} aria-hidden="true" />}{label}</dt>
            <dd>{value}</dd>
          </div>)}
        </dl>
      </section>

      {bin.used === 0 && <StockCallout title="This bin is empty">{product ? 'Add stock to replenish this bin.' : 'This bin has no stock.'}</StockCallout>}

      {product && <div className={`${drawer.card} ${styles.defaultBin}`}>
        <span className={styles.iconTile}><img src={starIcon} alt="" /></span>
        <div className={styles.defaultCopy}>
          <strong>{isDefault ? 'Default bin for this product' : 'Not the default bin'}</strong>
          <p className={drawer.muted}>{isDefault ? `New stock for ${product.sku} goes here first.` : `New stock for this product goes to ${product.defaultBin}.`}</p>
        </div>
        <Button leadingIcon={isDefault ? checkIcon : starIcon} disabled={isDefault} onClick={setDefaultBin}>{isDefault ? 'Default' : 'Set as default bin'}</Button>
      </div>}

      {(hasSaveError || demo === 'Default bin save failed') && <StockCallout title="Default bin could not be saved">Try again.</StockCallout>}

      {bin.contents.length > 1 && <section className={`${drawer.card} ${styles.card}`}>
        <SectionCardTitle icon={packageIcon} variant="compact">Contents</SectionCardTitle>
        <dl className="interaction-details">{bin.contents.map(item => <div key={item.sku}><dt>{item.sku}</dt><dd>{item.quantity}</dd></div>)}</dl>
      </section>}

      <section className={`${drawer.card} ${styles.card}`}>
        <SectionCardTitle icon={movementsIcon} variant="compact" action={<Button appearance="ghost" onClick={onLog}>View log</Button>}>Recent movements · this bin</SectionCardTitle>
        {history.length ? <ul className={styles.movements}>
          {history.slice(0, 3).map(row => <li key={row.id}>
            <Badge tone={row.type === 'Inbound' ? 'success' : row.type === 'Outbound' ? 'error' : 'neutral'}>{row.type}</Badge>
            <strong>{row.quantity}</strong>
            <span className={styles.movementReference}>{row.partner}</span>
            <time className={drawer.muted} dateTime={row.date}>{movementDateFormatter.format(new Date(`${row.date}T00:00:00Z`))}</time>
          </li>)}
        </ul> : <div className={styles.emptyMovements}>
          <EmptyState size="compact" icon="bins" title="No movements recorded for this bin." />
        </div>}
      </section>
    </div>
    <footer className={drawer.footer}>
      <span className={`${drawer.footerHint} ${styles.footerHint}`}>Bin {binId}</span>
      <Button size="medium" leadingIcon={moveIcon} disabled={!assigned || stock === 0} onClick={() => { if (assigned) onMove(assigned) }}>Move</Button>
      <Button size="medium" hierarchy="primary" leadingIcon={plusIcon} disabled={!assigned || !bin.room} onClick={() => { if (assigned) onAddStock(assigned) }}>Add stock</Button>
    </footer>
  </>}</AddStockDrawer>
}
