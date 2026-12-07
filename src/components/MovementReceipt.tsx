import type { ReactNode } from 'react'
import { Button } from './Button'
import { MovementBox } from './MovementBox'
import { ProductIdentity } from './ProductIdentity'
import { dateLabel, localDateValue } from './dateValues'
import { movementTypeLabels, type MovementReceiptData } from './inventoryHistory'
import { units } from './stockInventory'
import styles from './AddStockPanel.module.css'
import './InventoryFlows.css'

const movementVerbs = { inbound: 'received', outbound: 'dispatched', transfer: 'moved' }

export function MovementReceipt({ receipt, recordedBy, children, secondaryAction, onDone }: {
  receipt: MovementReceiptData
  recordedBy?: string
  children?: ReactNode
  secondaryAction?: ReactNode
  onDone: () => void
}) {
  const { type, quantity, source, destinations, date, recordedAt, reference, supplier, batch, note } = receipt
  const bins = destinations.map(({ bin, quantity }) => destinations.length > 1 ? `${bin} (${units(quantity)})` : bin).join(', ')
  const route = type === 'transfer' && source && bins ? `${source} → ${bins}` : ''
  const location = type === 'inbound' && bins ? `into ${bins}` : type === 'outbound' && source ? `out of ${source}` : route
  const recordedDate = recordedAt === undefined ? undefined : new Date(recordedAt)
  const recordedDay = recordedDate && localDateValue(recordedDate)
  const recordedLabel = recordedDate && recordedDay && `${recordedBy && recordedDay === localDateValue(new Date()) ? 'Today' : dateLabel(recordedDay)}, ${recordedDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}`

  return <>
    <div className={`${styles.body} interaction-body`}>
      <div className="interaction-success movement-confirmation" role="status">
        <MovementBox type={type} />
        <strong>{units(quantity)} {movementVerbs[type]}</strong>
        <span>{[receipt.name, location].filter(Boolean).join(' · ')}</span>
      </div>
      <div className="interaction-panel movement-summary-panel">
        <div className="movement-summary-product">
          <ProductIdentity name={receipt.name} category={`${receipt.category} · ${receipt.sku}`} image={receipt.image} />
        </div>
        <dl className="interaction-details movement-summary-details">
          <div><dt>Type</dt><dd>{movementTypeLabels[type]}</dd></div>
          <div><dt>{type === 'transfer' ? 'From → To' : 'Bin'}</dt><dd>{type === 'transfer' ? `${source || '—'} → ${bins || '—'}` : source || bins || '—'}</dd></div>
          <div><dt>Reference</dt><dd>{reference || '—'}</dd></div>
          {supplier && <div><dt>Supplier</dt><dd>{supplier}</dd></div>}
          {batch && <div><dt>Batch</dt><dd>{batch}</dd></div>}
          {note && <div><dt>Note</dt><dd>{note}</dd></div>}
          {date !== recordedDay && <div><dt>Movement date</dt><dd>{dateLabel(date)}</dd></div>}
          {recordedLabel && <div><dt>Recorded</dt><dd>{[recordedLabel, recordedBy].filter(Boolean).join(' · ')}</dd></div>}
        </dl>
      </div>
      {children}
    </div>
    <footer className={styles.footer}>
      {receipt.id && <span className={styles.footerHint}>Movement ID MV-{receipt.id.slice(0, 5).toUpperCase()}</span>}
      {secondaryAction}
      <Button hierarchy="primary" size="medium" onClick={onDone}>Done</Button>
    </footer>
  </>
}
