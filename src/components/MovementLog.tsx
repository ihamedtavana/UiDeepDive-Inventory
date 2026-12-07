import { useId } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { Badge } from './Badge'
import { Button } from './Button'
import { EmptyState } from './EmptyState'
import { OverlayHeader } from './OverlayHeader'
import { movementDateFormatter, movementRows } from './inventoryHistory'
import type { StockDelivery } from './stockInventory'
import { periodRangeLabel, type Period } from './dashboardPeriod'
import styles from './AddStockPanel.module.css'

export function MovementLog({ deliveries, warehouse, period, shelf, bin, onClose }: { deliveries: StockDelivery[]; warehouse: string; period: Period; shelf?: string; bin?: string; onClose: () => void }) {
  const id = useId()
  const rows = movementRows(deliveries, warehouse, period, { shelf, bin })
  return <AddStockDrawer titleId={id} variant="modal" width="wide" isBusy={false} onClose={onClose}>{close => <>
    <OverlayHeader id={id} title="Stock movement log" description={[warehouse, bin ?? shelf, typeof period === 'string' ? period : periodRangeLabel(period, true)].filter(Boolean).join(' · ')} onClose={close} />
    <div className={styles.body}>
      <table className="data-table local-movement-table"><thead><tr><th scope="col">Product</th><th scope="col">Type</th><th scope="col">Quantity</th><th scope="col">Reference</th><th scope="col">Date</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}><td><strong>{row.name}</strong><span className="table-secondary">{row.sku}</span></td>
          <td><Badge tone={row.type === 'Inbound' ? 'success' : row.type === 'Outbound' ? 'error' : 'neutral'}>{row.type}</Badge></td><td>{row.quantity}</td>
          <td>{row.partner}</td><td>{movementDateFormatter.format(new Date(`${row.date}T00:00:00Z`))}</td></tr>)}</tbody>
      </table>
      {!rows.length && (bin
        ? <EmptyState size="compact" icon="bins" title="No movements recorded for this bin." />
        : <EmptyState illustration="movements" title="No movements in this period." />)}
    </div>
    <footer className={styles.footer}><Button size="medium" onClick={close}>Close</Button></footer>
  </>}</AddStockDrawer>
}
