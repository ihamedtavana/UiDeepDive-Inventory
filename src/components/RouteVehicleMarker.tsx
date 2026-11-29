import { shipmentAsset, type ShipmentRecord } from './shipmentCatalog'
export function RouteVehicleMarker({ shipment, point }: { shipment: ShipmentRecord; point: number[] }) {
 return <span className={`route-vehicle-marker route-vehicle-marker--${shipment.status.toLowerCase().replace(' ','-')}`} style={{left:point[0],top:point[1]}}><span><img src={shipmentAsset(shipment.design.assets.imgIcon)} alt=""/></span></span>
}
