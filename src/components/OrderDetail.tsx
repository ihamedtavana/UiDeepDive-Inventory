import { useId, useState } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { Badge } from './Badge'
import { Button } from './Button'
import { OverlayHeader } from './OverlayHeader'
import { OrderStatus } from './OrderStatus'
import { ProductIdentity } from './ProductIdentity'
import { StockCallout } from './StockCallout'
import { advanceOrder, demoOrder, orderSteps, readOrderProgress, type OrderStep } from './demoOrders'
import { shipmentCatalog } from './shipmentCatalog'
import styles from './AddStockPanel.module.css'

const orderDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const actions = { Created: 'Mark as picked', Picked: 'Mark as packed', Packed: 'Mark as shipped', Shipped: 'Track shipment' }

export function OrderDetail({ order, warehouse, onTrack, onClose }: { order: Parameters<typeof demoOrder>[0]; warehouse: string; onTrack: (shipment: string) => void; onClose: () => void }) {
  const id = useId()
  const data = demoOrder(order)
  const [progress, setProgress] = useState(() => readOrderProgress(warehouse, order))
  const [error, setError] = useState(false)
  const step = [...orderSteps].reverse().find(item => progress[item]) ?? data.initialStep
  const next = orderSteps[orderSteps.indexOf(step) + 1]
  const stamps: Partial<Record<OrderStep, string>> = data.initialStep === 'Packed' ? { Created: '28 Oct · 15:20', Picked: '29 Oct · 08:40', Packed: '29 Oct · 09:05' } : { Created: '26 Oct · 08:30' }
  for (const stage of orderSteps) if (progress[stage]) stamps[stage] = orderDate.format(new Date(progress[stage]!))
  const total = data.items.reduce((sum, item) => sum + item.quantity, 0)
  const shipment = shipmentCatalog.find(item => item.id === data.shipmentId)

  return <AddStockDrawer titleId={id} isBusy={false} onClose={onClose}>{close => <>
    <OverlayHeader id={id} title={`Order #${order}`} description={`Outbound · ${data.customer} · created ${data.createdAt}`} onClose={close} />
    <div className={`${styles.body} interaction-body order-sheet`}>
      <OrderStatus step={step} stamps={stamps} quantity={total} shipment={[data.shipmentId, shipment?.vehicle].filter(Boolean).join(' · ')} />
      <section className="interaction-panel"><div className="interaction-panel-header">Items <Badge>{data.items.length} lines · {total} units</Badge></div>
        <ul className="interaction-item-list">{data.items.map(({ product, quantity }) => <li key={product.sku}>
          <ProductIdentity name={product.name} category={step === 'Created' ? `${product.sku} · ${product.defaultBin}` : `${product.sku} · picked from ${product.defaultBin}`} image={product.image} />
          <strong>× {quantity}</strong><Badge tone={step === 'Created' ? 'neutral' : 'success'}>{step === 'Created' ? 'To pick' : step === 'Shipped' ? 'Shipped' : 'Picked'}</Badge>
        </li>)}</ul>
      </section>
      <section className="interaction-panel"><div className="interaction-panel-header">Customer &amp; delivery</div>
        <dl className="interaction-details"><div><dt>Customer</dt><dd>{data.customer}</dd></div><div><dt>Ship to</dt><dd>{data.address}</dd></div></dl>
      </section>
      {error && <StockCallout tone="error" title="Order status could not be saved">Try again.</StockCallout>}
    </div>
    <footer className={styles.footer}><span className={styles.footerHint}>Stock already deducted from bins</span>
      <Button size="medium" onClick={() => window.print()}>Print packing slip</Button>
      <Button size="medium" hierarchy="primary" onClick={() => { if (!next) { onTrack(data.shipmentId); return } try { setProgress(advanceOrder(warehouse, order, next)); setError(false) } catch { setError(true) } }}>{actions[step]}</Button>
    </footer>
  </>}</AddStockDrawer>
}
