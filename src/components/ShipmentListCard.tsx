import type { KeyboardEventHandler, Ref } from 'react'
import { ShipmentCard } from './ShipmentCard'
import { FocusRing } from './FocusRing'
import type { ShipmentRecord } from './shipmentCatalog'
export function ShipmentListCard({ shipment, state = 'Default', isFocused = false, onSelect, onKeyDown, ref }: { shipment: ShipmentRecord; state?: 'Default'|'Hover'|'Selected'; isFocused?: boolean; onSelect: () => void; onKeyDown?: KeyboardEventHandler<HTMLButtonElement>; ref?: Ref<HTMLButtonElement> }) {
  return <button type="button" ref={ref} className={`shipment-list-card shipment-list-card--${state.toLowerCase()}${isFocused?' is-focused':''}`} aria-pressed={state === 'Selected'} aria-controls="shipment-route-map" onClick={onSelect} onKeyDown={onKeyDown}><ShipmentCard shipment={shipment}/><FocusRing/></button>
}
