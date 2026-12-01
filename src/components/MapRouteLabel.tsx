import type { CSSProperties } from 'react'

type MapRouteLabelProps = { title: string; point: number[]; placement?: 'above' | 'below' }

export function MapRouteLabel({ title, point, placement }: MapRouteLabelProps) {
  const style = placement
    ? { top: point[1], '--pin-x': `${point[0]}px` } as CSSProperties
    : { left: point[0], top: point[1] }
  return <span className="map-route-label" data-placement={placement} style={style}>{title}</span>
}
