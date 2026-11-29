export function MapRouteLabel({ title, point }: { title: string; point: number[] }) {
  return <span className="map-route-label" style={{left:point[0],top:point[1]}}>{title}</span>
}
