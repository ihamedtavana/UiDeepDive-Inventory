import { useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { Search } from './Search'
import { Badge } from './Badge'
import { ShipmentListCard } from './ShipmentListCard'
import { ShipmentRouteMap } from './ShipmentRouteMap'
import { shipmentCatalog } from './shipmentCatalog'
import back from '../assets/warehouse-switch/imgBackToDashboard.svg'
import './ShipmentsOnRoad.css'
export function ShipmentsOnRoad({ onClose }: { onClose: () => void }) {
 const [query,setQuery]=useState(''),[selected,setSelected]=useState(shipmentCatalog[0])
 const heading=useRef<HTMLHeadingElement>(null),cards=useRef<(HTMLButtonElement|null)[]>([])
 const matches=shipmentCatalog.filter(s=>`${s.id} ${s.vehicle} ${s.destination} ${s.status} Frankfurt Hub`.toLowerCase().includes(query.trim().toLowerCase()))
 useEffect(()=>{heading.current?.focus()},[])
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();onClose()}};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close)},[onClose])
 return <div className="shipments-workspace"><section className="shipment-list-panel"><header className="shipment-panel-heading"><Button isIconOnly aria-label="Back to dashboard" onClick={onClose}><img src={back} alt=""/></Button><div><h1 ref={heading} tabIndex={-1}>Shipments on road</h1><p>Select a shipment to see its route.</p></div></header><div className="shipment-search"><Search hasShortcut={false} aria-label="Search shipments" placeholder="Search shipments…" value={query} onChange={e=>setQuery(e.target.value)}/><div className="divider"/></div><div className="shipment-list-caption"><span>4 active · 1 delivered</span><Badge>{matches.length}</Badge></div><div className="shipment-list" role="group" aria-label="Shipments on road">{matches.map((s,index)=><ShipmentListCard key={s.id} ref={el=>{cards.current[index]=el}} shipment={s} state={selected.id===s.id?'Selected':'Default'} onSelect={()=>setSelected(s)} onKeyDown={event=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?matches.length-1:Math.max(0,Math.min(matches.length-1,index+(event.key==='ArrowDown'?1:-1)));cards.current[next]?.focus()}}/>)}{!matches.length&&<p role="status">No shipments match “{query}”.</p>}</div></section><ShipmentRouteMap shipment={selected}/></div>
}
