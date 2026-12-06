import { useEffect, useState } from 'react'
import { Badge } from './Badge'
import { StockBox } from './StockBox'
import { orderSteps, type OrderStep } from './demoOrders'
import { BIN_CAPACITY, units } from './stockInventory'
import check from '../assets/remaining1_imgCheck.svg'
import speedLines from '../assets/order-shipped-speed-lines.svg'
import './InventoryInteractions.css'

const titles = { Created: 'Order created', Picked: 'Items picked', Packed: 'Packed, ready to ship', Shipped: 'Order shipped' }

export function OrderStatus({ step, stamps, quantity, shipment }: { step: OrderStep; stamps: Partial<Record<OrderStep, string>>; quantity: number; shipment: string }) {
  const index = orderSteps.indexOf(step)
  const [isPicked, setIsPicked] = useState(false)
  useEffect(() => {
    if (step !== 'Picked') { setIsPicked(false); return }
    const timer = window.setTimeout(() => setIsPicked(true), 90)
    return () => window.clearTimeout(timer)
  }, [step])
  const artState = step === 'Shipped' ? 'success' : step === 'Packed' ? 'full' : step === 'Picked' ? 'filling' : 'empty'
  const description = { Created: `${units(quantity)} to pick`, Picked: `${units(quantity)} picked`, Packed: `${units(quantity)} sealed in 1 box`, Shipped: `On the way with ${shipment}` }[step]
  return <section className="order-status" aria-label="Order status">
    <div className="order-status-summary">
      <div className="order-status-art" data-step={step} aria-hidden="true">
        {step !== 'Shipped' && <svg className="order-status-arc" viewBox="0 0 176 124"><rect x="1" y="1" width="174" height="122" rx="8" pathLength="100" /></svg>}
        {step === 'Shipped' && <img src={speedLines} alt="" className="order-speed-lines" />}
        <div key={step} className="order-status-carton"><StockBox width={160} state={artState} adding={step === 'Created' || (step === 'Picked' && !isPicked) ? 0 : BIN_CAPACITY} isSealed={step === 'Packed'} /></div>
      </div>
      <div className="interaction-stack" aria-live="polite" key={step}><span className="interaction-muted">Order status · Step {index + 1} of {orderSteps.length}</span>
        <strong className="interaction-title">{titles[step]}</strong><span>{description}</span><div className="interaction-inline"><Badge tone="error">Outbound</Badge>{step === 'Packed' && <Badge>Ships today by 18:00</Badge>}{step === 'Shipped' && <Badge tone="success">Dispatched</Badge>}</div>
      </div>
    </div>
    <ol className="order-status-steps" style={{ '--order-progress': index / (orderSteps.length - 1) } as React.CSSProperties}>
      {orderSteps.map((label, position) => <li key={label} data-state={position < index || step === 'Shipped' ? 'done' : position === index ? 'current' : 'next'} aria-current={label === step ? 'step' : undefined}>
        <span className="order-status-node" aria-hidden="true"><i style={{ maskImage: `url(${check})` }} /></span><strong>{label}</strong><span className="interaction-muted">{stamps[label] ?? '—'}</span>
      </li>)}
    </ol>
  </section>
}
