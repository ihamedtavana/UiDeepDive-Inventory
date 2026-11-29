import { Badge } from './Badge'
import { shipmentTone, type ShipmentRecord } from './shipmentCatalog'
export function ShipmentCard({ shipment }: { shipment: ShipmentRecord }) {
  return <span className="shipment-card"><span className="shipment-card-info"><strong>{shipment.id}</strong><small>{shipment.vehicle}</small><Badge tone={shipmentTone(shipment.status)}>{shipment.status}</Badge></span><img className="shipment-card-vehicle" src={shipment.image} alt=""/><span className="shipment-card-stops"><span><small>Origin</small><b>Frankfurt Hub</b></span><span><small>Destination</small><b>{shipment.destination}</b></span></span></span>
}
