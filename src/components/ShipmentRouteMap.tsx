import { useEffect, useRef, useState } from 'react'
import { useCompactMapLayout } from './useDashboardLayout'
import { Button } from './Button'
import { RouteSummaryCard } from './RouteSummaryCard'
import { MapRouteLabel } from './MapRouteLabel'
import { MapCityLabel } from './MapCityLabel'
import { RouteVehicleMarker } from './RouteVehicleMarker'
import { RouteDestinationPin } from './RouteDestinationPin'
import { shipmentAsset, shipmentCatalog, type ShipmentRecord } from './shipmentCatalog'
import motionPaths from './shipmentMotionPaths.json'
type Camera = { k:number; tx:number; ty:number }
const first=shipmentCatalog[0].design.camera
// Timings follow the supplied animation reference; visual geometry comes from Figma.
const motion={camera:700,reveal:650,delay:160}
function pointAlong(points:number[][],fraction:number) {
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 const distance=lengths[lengths.length-1]*fraction;let i=1;while(i<points.length-1&&lengths[i]<distance)i++
 const t=(distance-lengths[i-1])/(lengths[i]-lengths[i-1]||1);return [points[i-1][0]+(points[i][0]-points[i-1][0])*t,points[i-1][1]+(points[i][1]-points[i-1][1])*t]
}
export function ShipmentRouteMap({ shipment:s }: { shipment: ShipmentRecord }) {
 const [camera,setCamera]=useState<Camera>(s.design.camera),[reveal,setReveal]=useState(0),[zoom,setZoom]=useState(1)
 const current=useRef(camera),wrap=useRef<HTMLDivElement>(null),raf=useRef(0),previous=useRef(s.id)
 const [isReduced,setIsReduced]=useState(()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false)
 useEffect(()=>{const mq=window.matchMedia?.('(prefers-reduced-motion: reduce)');if(!mq)return;const change=()=>setIsReduced(mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change)},[])
 const isCompact = useCompactMapLayout()
 const [viewport, setViewport] = useState({ width: 992, height: 884 })
 useEffect(() => {
   if (!wrap.current || typeof ResizeObserver === 'undefined') return
   const observer = new ResizeObserver(([entry]) => {
     const { width, height } = entry.contentRect
     if (width && height) setViewport({ width, height })
   })
   observer.observe(wrap.current)
   return () => observer.disconnect()
 }, [])
 const bounds = s.design.layers.find(layer => layer.kind === 'Casing')!
 const centerX = isCompact ? bounds.x + bounds.width / 2 : 496
 const centerY = isCompact ? bounds.y + bounds.height / 2 : 442
 const scale = isCompact
   ? Math.min(viewport.width * 0.78 / bounds.width, viewport.height * 0.66 / bounds.height, 1.35)
   : Math.min(viewport.width / 992, viewport.height / 884)
 useEffect(()=>{setZoom(1)},[s.id])
 useEffect(()=>{
  cancelAnimationFrame(raf.current)
  const from=current.current,base=s.design.camera,to={k:base.k*zoom,tx:centerX-(centerX-base.tx)*zoom,ty:centerY-(centerY-base.ty)*zoom}
  const isSelection=previous.current!==s.id,hasReveal=isSelection||reveal===0;previous.current=s.id
  if(isReduced){current.current=to;setCamera(to);setReveal(1);return}
  const start=performance.now(),duration=hasReveal?motion.delay+motion.reveal:280
  const frame=(now:number)=>{const elapsed=now-start,t=Math.min(1,elapsed/(isSelection?motion.camera:280)),ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
   const k=Math.exp(Math.log(from.k)+(Math.log(to.k)-Math.log(from.k))*ease)
   const center=(axis:'tx'|'ty',mid:number)=>{const a=(mid-from[axis])/from.k,b=(mid-to[axis])/to.k;return mid-k*(a+(b-a)*ease)}
   const next={k,tx:center('tx',centerX),ty:center('ty',centerY)};current.current=next;setCamera(next)
   if(hasReveal)setReveal(1-Math.pow(1-Math.min(1,Math.max(0,(elapsed-motion.delay)/motion.reveal)),3))
   if(elapsed<duration)raf.current=requestAnimationFrame(frame)
  };raf.current=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf.current)
  // Reveal is an output of this animation, not a trigger.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[s.id,zoom,isReduced,centerX,centerY])
 const d=s.design,assets=d.assets,target=d.camera,relative=camera.k/target.k
 const path=motionPaths[s.id as keyof typeof motionPaths]
 const world=pointAlong(path,s.progress/100*reveal)
 const animatedPoint=reveal>=1?d.markers.RouteVehicleMarker:[world[0]*target.k+target.tx-20,world[1]*target.k+target.ty-20]
 const maskPath=path.map(p=>`${p[0]*target.k+target.tx},${p[1]*target.k+target.ty}`).join(' ')
 const changeZoom=(factor:number)=>setZoom(z=>Math.max(.6,Math.min(2.4,z*factor)))
 const destination=d.markers.RouteDestinationPin??[d.markers.RouteVehicleMarker[0]+4,d.markers.RouteVehicleMarker[1]-37]
 const pinLabel = (title: string, pin: number[], placement: 'above' | 'below') => {
   const x = viewport.width / 2 + ((pin[0] + 16) * relative + camera.tx - target.tx * relative - centerX) * scale
   const y = viewport.height / 2 + (pin[1] * relative + camera.ty - target.ty * relative - centerY) * scale
   if (x < 0 || x > viewport.width || y < 0 || y > viewport.height) return null
   return <MapRouteLabel title={title} point={[x, y]} placement={placement} />
 }
 return <div className="shipment-route-map" id="shipment-route-map" role="region" aria-label={`Route map for ${s.id}`}><div className="shipment-map-viewport" ref={wrap}><div className="shipment-map-scene" style={{transformOrigin:'0 0',transform:`scale(${scale}) translate(${-centerX}px, ${-centerY}px)`}}>
  <img className="shipment-map-base" src={shipmentAsset(shipmentCatalog[0].design.assets.imgMapBase)} alt="" style={{transform:`translate(${camera.tx-160*camera.k}px,${camera.ty-160*camera.k}px) scale(${camera.k/first.k})`}}/>
  <div className="shipment-map-geometry" style={{transform:`translate(${camera.tx-target.tx*relative}px,${camera.ty-target.ty*relative}px) scale(${relative})`}}>
   {d.cities.map(c=><MapCityLabel key={c.name} city={c.name} point={c.point}/>)}
   <svg className="shipment-route-layers" width="992" height="884" aria-hidden="true"><defs><mask id="shipment-reveal"><polyline points={maskPath} fill="none" stroke="white" strokeWidth="12" pathLength="1" strokeDasharray="1" strokeDashoffset={1-reveal}/></mask></defs>{d.layers.map(layer=><image key={layer.kind} href={shipmentAsset(layer.asset)} x={layer.x} y={layer.y} width={layer.width} height={layer.height} mask={layer.kind==='Travelled'?'url(#shipment-reveal)':undefined}/>)}</svg>
   <img className="shipment-origin-marker" src={shipmentAsset(assets.imgStateDefaultCurrentNo)} alt="" style={{left:d.markers.MapMarker[0],top:d.markers.MapMarker[1]}}/>
   <RouteDestinationPin shipment={s} point={destination}/><RouteVehicleMarker shipment={s} point={animatedPoint}/>
   {!isCompact && <><MapRouteLabel title="Frankfurt Hub" point={d.labels[0]}/><MapRouteLabel title={s.destination} point={d.labels[1]}/></>}
  </div></div>
  {isCompact && <>{pinLabel('Frankfurt Hub', d.markers.MapMarker, 'above')}{pinLabel(s.destination, [destination[0], destination[1] + 44], 'below')}</>}
  </div><RouteSummaryCard shipment={s}/><div className="shipment-map-controls"><Button leadingIcon={shipmentAsset(assets.imgLeadingIcon)} onClick={()=>setZoom(1)}>Recenter route</Button><div><Button isIconOnly className="shipment-zoom" aria-label="Zoom in" disabled={zoom>=2.4} onClick={()=>changeZoom(1.25)}><img src={shipmentAsset(assets.imgZoomIn)} alt=""/></Button><Button isIconOnly className="shipment-zoom" aria-label="Zoom out" disabled={zoom<=.6} onClick={()=>changeZoom(.8)}><img src={shipmentAsset(assets.imgZoomOut)} alt=""/></Button></div></div><div className="shipment-map-legend"><span><i/>Origin</span><span><i/>Travelled</span><span><img src={shipmentAsset(assets.imgRemainingLine)} alt=""/>Remaining</span></div><span className="sr-only" role="status">{s.id}: Frankfurt Hub to {s.destination}, {s.status}, {s.progress}% complete.</span></div>
}
