import { shipmentAsset, type ShipmentRecord } from './shipmentCatalog'
export function RouteDestinationPin({ shipment, point }: { shipment: ShipmentRecord; point: number[] }) {
 return <span className="route-destination-pin" style={{left:point[0],top:point[1]}}><i/><span><img src={shipmentAsset(shipment.design.assets.imgIcon1)} alt=""/></span><img className="route-destination-anchor" src={shipmentAsset(shipment.design.assets.imgAnchor ?? '0-imgAnchor.svg')} alt=""/></span>
}
