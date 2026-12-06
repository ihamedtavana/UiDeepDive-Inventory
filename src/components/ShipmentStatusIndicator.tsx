import truckIcon from '../assets/remaining1_imgTruck01.svg'
import checkIcon from '../assets/remaining1_imgCheck.svg'

export type ShipmentStatus = 'Loading' | 'In Transit' | 'Delivered'

type Props = {
  status: ShipmentStatus
  progress: number
  label: string
}

export function ShipmentStatusIndicator({ status, progress, label }: Props) {
  const isComplete = status === 'Delivered'
  const stateClass = isComplete ? ' is-complete' : ''

  return <div className="shipment-progress" role="progressbar" aria-label={label}
    aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
    <span className={`shipment-track${stateClass}`}><span style={{ width: `${progress}%` }} /></span>
    <span className={`shipment-marker${stateClass}`} style={{ left: `calc(12px + (100% - 24px) * ${progress / 100})` }}>
      <img src={isComplete ? checkIcon : truckIcon} alt="" />
    </span>
  </div>
}
