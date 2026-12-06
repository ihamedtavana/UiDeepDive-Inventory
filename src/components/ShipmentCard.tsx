import { Badge, type BadgeTone } from './Badge'
import { shipmentTone, type ShipmentRecord } from './shipmentCatalog'
import { ShipmentStatusIndicator, type ShipmentStatus } from './ShipmentStatusIndicator'
import packageIcon from '../assets/remaining1_imgPackage.svg'
import clockIcon from '../assets/remaining1_imgClock.svg'
import mapIcon from '../assets/remaining1_imgMap01.svg'

export type DashboardShipment = {
  id: string
  vehicle: string
  status: ShipmentStatus
  image: string
  destination: string
  end: string
  units: string
  percent: number
  km: string
}

const statusTones: Record<ShipmentStatus, BadgeTone> = {
  Loading: 'brand',
  'In Transit': 'warning',
  Delivered: 'success',
}

export function ShipmentCard(props: { shipment: DashboardShipment | ShipmentRecord }) {
  if (!('percent' in props.shipment)) return <ShipmentRouteCard shipment={props.shipment} />
  const { shipment } = props;
  return <article className="shipment" aria-label={shipment.id}>
    <div className="shipment-top">
      <div>
        <strong>{shipment.id}</strong>
        <p>{shipment.vehicle}</p>
        <Badge tone={statusTones[shipment.status]}>{shipment.status}</Badge>
      </div>
      <img src={shipment.image} alt="" />
    </div>
    <div className="shipment-route">
      <div className="route-labels"><strong>New York Central</strong><strong>{shipment.destination}</strong></div>
      <ShipmentStatusIndicator status={shipment.status} progress={shipment.percent} label={`Shipment ${shipment.id} progress`} />
      <div className="route-dates"><span>01 Nov</span><span>{shipment.end}</span></div>
    </div>
    <div className="shipment-metrics">
      <span><img className="icon" src={packageIcon} alt="" />{shipment.units} <small>Units</small></span>
      <span><img className="icon" src={clockIcon} alt="" />{shipment.percent}%</span>
      <span><img className="icon" src={mapIcon} alt="" />{shipment.km} <small>KM</small></span>
    </div>
  </article>
}

function ShipmentRouteCard({ shipment }: { shipment: ShipmentRecord }) {
  return <span className="shipment-card"><span className="shipment-card-info"><strong>{shipment.id}</strong><small>{shipment.vehicle}</small><Badge tone={shipmentTone(shipment.status)}>{shipment.status}</Badge></span><img className="shipment-card-vehicle" src={shipment.image} alt=""/><span className="shipment-card-stops"><span><small>Origin</small><b>Frankfurt Hub</b></span><span><small>Destination</small><b>{shipment.destination}</b></span></span></span>
}
