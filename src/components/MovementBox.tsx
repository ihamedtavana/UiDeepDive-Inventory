import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { movementBoxMotion } from './movementBoxMotion'
import shadow from '../assets/movement-shadow.svg'
import flapBack from '../assets/movement-flap-back.svg'
import flapLeft from '../assets/movement-flap-left.svg'
import flapRight from '../assets/movement-flap-right.svg'
import opening from '../assets/movement-opening.svg'
import transferShadow from '../assets/movement-transfer-shadow.svg'
import transferFrom from '../assets/movement-transfer-from-back.svg'
import transferTo from '../assets/movement-transfer-to-back.svg'
import cartonStatic from '../assets/movement-carton-static.svg'
import transferStatic from '../assets/movement-transfer-static.svg'
import './MovementBox.css'

type MovementType = keyof typeof movementBoxMotion
const cartonParcels = [[74.36, 81.81, 4.5], [93.05, 81.54, 2.5], [111.75, 80.70, -3.5], [130.45, 81.74, 4], [149.14, 80.48, -5]]
const transferParcels = [[263.49, 101.53, 4.5], [293.40, 100.64, -3.5], [323.31, 100.46, -5]]

function parcels(positions: number[][], firstTrack: number) {
  return positions.map(([left, top, angle], index) => <span className="movement-box-parcel" key={left}
    data-track={firstTrack + index} style={{ left, top, '--movement-base-angle': `${angle}deg` } as CSSProperties} />)
}

export function MovementBox({ type, motion = 'animated' }: { type: MovementType; motion?: 'animated' | 'static' }) {
  const root = useRef<HTMLDivElement>(null)
  const isTransfer = type === 'transfer'

  useLayoutEffect(() => {
    if (motion === 'static' || !root.current || !window.matchMedia || !Element.prototype.animate) return
    const element = root.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let animations: Animation[] = []
    function update() {
      animations.forEach(animation => animation.cancel())
      animations = []
      if (preference.matches) return

      for (const layer of element.querySelectorAll<HTMLElement>('[data-track]')) {
        const tracks = movementBoxMotion[type][Number(layer.dataset.track)]
        for (const [property, values, offsets, easing] of tracks) {
          const unit = property === 'opacity' ? '' : property === '--movement-turn' ? 'rad' : 'px'
          const frames = values.map((value, index) => ({ [property]: `${value}${unit}`, offset: offsets[index], easing: easing[index] ?? (easing.length === 1 ? easing[0] : 'linear') }))
          animations.push(layer.animate(frames, { duration: 2000, fill: 'both' }))
        }
      }
      const startTime = document.timeline.currentTime
      if (startTime !== null) animations.forEach(animation => { animation.startTime = startTime })
    }

    update()
    preference.addEventListener('change', update)
    return () => {
      preference.removeEventListener('change', update)
      animations.forEach(animation => animation.cancel())
    }
  }, [type, motion])

  return <div ref={root} className="movement-box" data-type={type} data-motion={motion} aria-hidden="true">
    <img className="movement-box-static" src={isTransfer ? transferStatic : cartonStatic} alt="" />
    {motion === 'animated' && <div className="movement-box-animation">
      {isTransfer ? <>
        <img className="movement-box-transfer-shadow movement-box-transfer-shadow--from" src={transferShadow} alt="" />
        <img className="movement-box-transfer-shadow movement-box-transfer-shadow--to" src={transferShadow} alt="" />
        <img className="movement-box-transfer-bin" src={transferFrom} alt="" data-track="0" />
        <img className="movement-box-transfer-bin" src={transferTo} alt="" data-track="1" />
        {parcels(transferParcels, 2)}
        <span className="movement-box-face movement-box-face--from" data-track="0" />
        <span className="movement-box-face movement-box-face--to" data-track="1" />
      </> : <>
        <img className="movement-box-shadow" src={shadow} alt="" />
        <div className="movement-box-carton" data-track="0">
          <img className="movement-box-flap-back" src={flapBack} alt="" />
          <img className="movement-box-opening" src={opening} alt="" />
          <img className="movement-box-flap-left" src={flapLeft} alt="" />
          <img className="movement-box-flap-right" src={flapRight} alt="" />
          {parcels(cartonParcels, 1)}
          <span className="movement-box-face" />
        </div>
      </>}
    </div>}
  </div>
}
