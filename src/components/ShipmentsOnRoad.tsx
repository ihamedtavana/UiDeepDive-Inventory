import { useEffect, useId, useRef, useState } from 'react'
import { Button } from './Button'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { useCompactMapLayout } from './useDashboardLayout'
import { Tab } from './Tab'
import { TabButton } from './TabButton'
import { Search } from './Search'
import { Badge } from './Badge'
import { ShipmentListCard } from './ShipmentListCard'
import { ShipmentRouteMap } from './ShipmentRouteMap'
import { shipmentCatalog } from './shipmentCatalog'
import back from '../assets/warehouse-switch/imgBackToDashboard.svg'
import './ShipmentsOnRoad.css'
export function ShipmentsOnRoad({ onClose, initialShipmentId }: { onClose: () => void; initialShipmentId?: string }) {
  const isCompact = useCompactMapLayout()
  const [view, setView] = useState<'list' | 'map'>(initialShipmentId ? 'map' : 'list')
 const [query,setQuery]=useState(''),[selected,setSelected]=useState(shipmentCatalog.find(shipment => shipment.id === initialShipmentId) ?? shipmentCatalog[0])
 const heading=useRef<HTMLHeadingElement>(null),cards=useRef<(HTMLButtonElement|null)[]>([])
 const workspaceId = useId()
 const [demo] = useDemoScenario('Shipments on road', 'No shipments|No matching shipments', { targetId: workspaceId })
 const matches=demo ? [] : shipmentCatalog.filter(s=>`${s.id} ${s.vehicle} ${s.destination} ${s.status} Frankfurt Hub`.toLowerCase().includes(query.trim().toLowerCase()))
 useEffect(()=>{heading.current?.focus()},[])
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();onClose()}};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close)},[onClose])
 return <div id={workspaceId} className="shipments-workspace" data-view={view}><section className="shipment-list-panel"><header className="shipment-panel-heading"><Button isIconOnly aria-label="Back to dashboard" onClick={onClose}><img src={back} alt=""/></Button><div><h1 ref={heading} tabIndex={-1}>Shipments on road</h1><p>Select a shipment to see its route.</p></div></header>
    <div className="workspace-view-picker">
      <Tab label="Shipment view">
        <TabButton isSelected={view === 'list'} onClick={() => setView('list')}>List</TabButton>
        <TabButton isSelected={view === 'map'} onClick={() => setView('map')}>Map</TabButton>
      </Tab>
    </div><div className="shipment-search"><Search aria-label="Search shipments" placeholder="Search shipments…" value={query} onChange={e=>setQuery(e.target.value)}/><div className="divider"/></div><div className="shipment-list-caption"><span>{demo === 'No shipments' ? '0 active · 0 delivered' : '4 active · 1 delivered'}</span><Badge>{matches.length}</Badge></div><div className="shipment-list" role="group" aria-label="Shipments on road">{matches.map((s,index)=><ShipmentListCard key={s.id} ref={el=>{cards.current[index]=el}} shipment={s} state={selected.id===s.id?'Selected':'Default'} onSelect={() => {
      setSelected(s)
      if (isCompact) {
        setView('map')
        requestAnimationFrame(() => heading.current?.focus())
      }
    }} onKeyDown={event=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?matches.length-1:Math.max(0,Math.min(matches.length-1,index+(event.key==='ArrowDown'?1:-1)));cards.current[next]?.focus()}}/>)}{!matches.length&&<div className="empty-state-region"><EmptyState size="compact" icon="shipments" title={demo === 'No matching shipments' ? 'No shipments match your search' : !demo && query.trim() ? `No shipments match “${query}”.` : 'No shipments on the road'} /></div>}</div></section>{selected && demo !== 'No shipments' ? <ShipmentRouteMap shipment={selected}/> : <div className="empty-state-region"><EmptyState illustration="shipments" title="No shipment route to show" /></div>}</div>
}
