import { useId } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { MovementReceipt } from './MovementReceipt'
import { OverlayHeader } from './OverlayHeader'
import type { MovementReceiptData } from './inventoryHistory'
import closeIcon from '../assets/overlay-close.svg'

export function MovementReceiptDialog({ receipt, onClose }: {
  receipt: MovementReceiptData
  onClose: () => void
}) {
  const id = useId()
  return <AddStockDrawer titleId={id} variant="modal" className="inventory-flow-modal movement-modal" isBusy={false} onClose={onClose}>{close => <>
    <OverlayHeader id={id} title="Movement details" closeIcon={closeIcon} onClose={close} />
    <MovementReceipt receipt={receipt} onDone={close} />
  </>}</AddStockDrawer>
}
