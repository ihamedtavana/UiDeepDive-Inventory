import { useId } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { useDemoScenario } from './demoScenarios'
import { MovementReceipt } from './MovementReceipt'
import { OverlayHeader } from './OverlayHeader'
import type { MovementReceiptData } from './inventoryHistory'
import closeIcon from '../assets/overlay-close.svg'

export function MovementReceiptDialog({ receipt, onClose }: {
  receipt: MovementReceiptData
  onClose: () => void
}) {
  const id = useId()
  const [demo] = useDemoScenario('Movement details', 'Inbound receipt|Outbound receipt|Transfer receipt', { scope: id })
  const type = demo === 'Inbound receipt' ? 'inbound' : demo === 'Outbound receipt' ? 'outbound' : demo === 'Transfer receipt' ? 'transfer' : undefined
  const source = receipt.source ?? receipt.destinations[0]?.bin ?? 'A1-L1-B1'
  const destination = receipt.destinations.find(item => item.bin !== source)?.bin ?? (source === 'A1-L1-B2' ? 'A1-L1-B1' : 'A1-L1-B2')
  const shownReceipt: MovementReceiptData = type ? { ...receipt, type,
    source: type === 'inbound' ? undefined : source,
    destinations: type === 'outbound' ? [] : [{ bin: destination, quantity: receipt.quantity }],
  } : receipt
  return <AddStockDrawer titleId={id} variant="modal" className="inventory-flow-modal movement-modal" isBusy={false} onClose={onClose}>{close => <>
    <OverlayHeader id={id} title="Movement details" closeIcon={closeIcon} onClose={close} />
    <MovementReceipt receipt={shownReceipt} onDone={close} />
  </>}</AddStockDrawer>
}
