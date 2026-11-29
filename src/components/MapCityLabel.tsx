import dot from '../assets/shipments/0-imgDot.svg'
export function MapCityLabel({ city, point }: { city: string; point: number[] }) { return <span className="map-city-label" style={{left:point[0],top:point[1]}}><img src={dot} alt=""/>{city}</span> }
