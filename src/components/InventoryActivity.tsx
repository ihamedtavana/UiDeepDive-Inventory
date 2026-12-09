import { periodRangeLabel, type Period, type PresetPeriod } from './dashboardPeriod'
import { useId, useState } from 'react'
import { useDashboardLayout } from './useDashboardLayout'
import { useListPreview } from './useListPreview'
import { Badge } from './Badge'
import { ChartTooltip } from './ChartTooltip'
import { Button } from './Button'
import { ShipmentCard, type DashboardShipment } from './ShipmentCard'
import { Tab } from './Tab'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { ProductIdentity } from './ProductIdentity'
import type { StockDelivery } from './stockInventory'
import { customMovementBars, movementRows, movementDateFormatter, periodMovementTotals, type MovementReceiptData } from './inventoryHistory'
import chartIcon from '../assets/remaining1_imgBarChart11.svg'
import trendIcon from '../assets/remaining1_imgTrendUp01.svg'
import truckIcon from '../assets/remaining1_imgTruck2.svg'
import van from '../assets/remaining1_imgWhiteMercedesStyleSprinterVanSideProfile2.webp'
import truck from '../assets/remaining1_imgWhiteAtegoBoxTruckProfile1.webp'
import lorry from '../assets/remaining1_imgMercedesBenzActrosSideProfile1.webp'
const chartData: Record<PresetPeriod, { label: string; detail: string; incoming: number; outgoing: number }[]> = {
  Today: [
    { label: '00–04', detail: 'Oct 31, 00:00–04:00', incoming: 8, outgoing: 0 },
    { label: '04–08', detail: 'Oct 31, 04:00–08:00', incoming: 14, outgoing: 10 },
    { label: '08–12', detail: 'Oct 31, 08:00–12:00', incoming: 21, outgoing: 0 },
    { label: '12–16', detail: 'Oct 31, 12:00–16:00', incoming: 19, outgoing: 120 },
    { label: '16–20', detail: 'Oct 31, 16:00–20:00', incoming: 12, outgoing: 5 },
    { label: '20–24', detail: 'Oct 31, 20:00–24:00', incoming: 8, outgoing: 5 },
  ],
  '7 days': [70, 84, 76, 80, 88, 90, 82].map((incoming, i) => ({ label: `${25 + i} Oct`, detail: `Oct ${25 + i}, 2026`, incoming, outgoing: [55, 60, 65, 70, 60, 80, 140][i] })),
  '30 days': [400, 390, 420, 430, 414, 416].map((incoming, i) => ({ label: `${2 + i * 5}–${6 + i * 5}`, detail: `Oct ${2 + i * 5}–${6 + i * 5}, 2026`, incoming, outgoing: [350, 380, 360, 400, 405, 415][i] })),
  '90 days': [1100, 1120, 1150, 1120, 1180, 1290].map((incoming, i) => ({ label: ['Aug 3', 'Aug 18', 'Sep 2', 'Sep 17', 'Oct 2', 'Oct 17'][i], detail: ['Aug 3–17', 'Aug 18–Sep 1', 'Sep 2–16', 'Sep 17–Oct 1', 'Oct 2–16', 'Oct 17–31'][i] + ', 2026', incoming, outgoing: [1000, 1050, 1080, 1050, 1120, 1190][i] })),
}

const shipments: DashboardShipment[] = [
  {id:'SHP-2041',vehicle:'Mercedes-Benz Atego 818',status:'Loading',image:van,destination:'Center-02',end:'04 Nov',units:'410',percent:0,km:'550'},
  {id:'SHP-2043',vehicle:'Mercedes-Benz Atego 818',status:'In Transit',image:truck,destination:'WH-01',end:'06 Nov',units:'700',percent:51,km:'980'},
  {id:'SHP-2044',vehicle:'Mercedes-Benz Actros 1845',status:'Delivered',image:lorry,destination:'WH-01',end:'06 Nov',units:'1200',percent:100,km:'940'},
]
const movementFilters = [{ label: 'All' }, { label: 'Inbound' }, { label: 'Outbound' }, { label: 'Transfer' }]

export function InventoryActivity({ period, warehouse, deliveries, onOpenShipments, onOpenMovement, onViewLog, shelf }: { shelf?: string; onOpenShipments?: () => void; onOpenMovement: (receipt: MovementReceiptData) => void; onViewLog?: () => void; period: Period; warehouse: string; deliveries: StockDelivery[] }) {
  const [isMovementExpanded, setIsMovementExpanded] = useState(true)
  const [isShipmentsExpanded, setIsShipmentsExpanded] = useState(true)
  const recentId = useId()
  const chartId = useId()
  const shipmentsId = useId()
  const [movementDemo] = useDemoScenario('Recent stock movements', 'No movements', { isVisible: Boolean(shelf) || isMovementExpanded, targetId: recentId })
  const [chartDemo] = useDemoScenario('Inventory movement', 'No chart data', { isVisible: !shelf && isMovementExpanded, targetId: chartId })
  const [shipmentsDemo] = useDemoScenario('Shipments On Road', 'No shipments', { isVisible: !shelf && isShipmentsExpanded, targetId: shipmentsId })
  const rows = movementRows(deliveries, warehouse, period, { shelf })
  const periodBars = typeof period === 'string' ? [...chartData[period]] : customMovementBars(rows, period)
  if (chartDemo) periodBars.length = 0
  if (!chartDemo && typeof period === 'string') {
    const recentTotals = periodMovementTotals(deliveries, warehouse, period)
    if (recentTotals.incoming || recentTotals.outgoing) periodBars.push({ label: 'Latest', detail: 'Latest local movements', ...recentTotals })
  }
  const layout = useDashboardLayout()
  const incoming = periodBars.reduce((sum, bar) => sum + bar.incoming, 0)
  const outgoing = periodBars.reduce((sum, bar) => sum + bar.outgoing, 0)
  const format = (value: number) => value.toLocaleString('en-US')
  const peak = Math.max(5, ...periodBars.flatMap(bar => [bar.incoming, bar.outgoing]))
  const step = 10 ** Math.floor(Math.log10(peak / 5))
  const max = Math.ceil(peak / (5 * step)) * 5 * step
  const [filter, setFilter] = useState(shelf ? 'Inbound' : 'All')
  const movementId = useId()
  const [dismissedTooltip,setDismissedTooltip] = useState<string | null>(null)
  const filtered = movementDemo ? [] : (filter === 'All' ? rows : rows.filter(movement => movement.type === filter)).slice(0, 5)
  const movementPreview = useListPreview(filtered, !shelf && layout === 'mobile' ? 2 : Infinity, 'movements')
  const shipmentPreview = useListPreview(shipmentsDemo ? [] : shipments, layout === 'desktop' ? Infinity : 2, 'shipments')
  const recentMovements = <section id={recentId} className="recent-movements"><SectionCardTitle icon={trendIcon} action={<><Tab label="Movement type" options={movementFilters} selected={filter} onChangeSelection={setFilter} /><Button hierarchy="primary" appearance="ghost" className="accent-action" onClick={onViewLog}>View log</Button></>}>{shelf ? `Recent movements · Shelf ${shelf}` : 'Recent stock movements'}</SectionCardTitle>
        <div className="table-wrap">
          <table className="data-table movements-table">
            <thead><tr><th>Product</th><th>Type</th><th>Qty</th><th>Date</th></tr></thead>
            <tbody id={movementPreview.listId}>
              {movementPreview.items.map(movement => (
                <tr key={movement.id}>
                  <td><div className="movement-product">
                    <ProductIdentity name={movement.name} category={movement.sku} image={movement.image} />
                    <Button
                      appearance="ghost"
                      className="movement-row-action"
                      aria-label={`View ${movement.type.toLowerCase()} movement for ${movement.name}${movement.partner ? ` · ${movement.partner}` : ''}`}
                      aria-haspopup="dialog"
                      onClick={() => onOpenMovement(movement.receipt)}
                    >
                      <Badge>{movement.partner}</Badge>
                    </Button>
                  </div></td>
                  <td data-label="Type"><Badge tone={movement.type === 'Inbound' ? 'success' : movement.type === 'Outbound' ? 'error' : 'neutral'}>{movement.type}</Badge></td>
                  <td data-label="Qty"><strong>{movement.quantity}</strong></td>
                  <td data-label="Date" className="table-muted"><time dateTime={movement.date}>{movementDateFormatter.format(new Date(`${movement.date}T00:00:00Z`))}</time></td>
                </tr>
              ))}
            </tbody>
          </table>
          {movementPreview.toggle}
          {!filtered.length && <EmptyState illustration="movements" title={shelf ? 'No movements for this shelf.' : 'No movements in this period.'}
            description={filter === 'All' ? 'No activity matches the current selection.' : `No ${filter.toLowerCase()} activity matches the current selection.`} />}
        </div>
      </section>
  if (shelf) return <SectionCard className="shelf-recent-movements">{recentMovements}</SectionCard>
  return <div className={`activity-layout${isMovementExpanded && isShipmentsExpanded ? ' is-expanded' : ''}`}>
    <SectionCard id={chartId} className="activity-column">
      <SectionCardTitle icon={chartIcon} hasChevron isExpanded={isMovementExpanded} controlsId={movementId} onToggle={() => setIsMovementExpanded(expanded => !expanded)}>Inventory movement</SectionCardTitle>
      <div id={movementId} className="section-disclosure" inert={!isMovementExpanded} aria-hidden={!isMovementExpanded || undefined}>
      <div className="section-disclosure-body">
      <div className="movement-chart">
        <div className="movement-summary">{[[format(incoming + outgoing),'Movements'],[format(incoming),'Incoming'],[format(outgoing),'Outbound'],[`${incoming >= outgoing ? '+' : ''}${format(incoming - outgoing)}`,'Net movement']].map(([v,l])=><div key={l}><strong>{v}</strong><span className={l === 'Incoming' ? 'legend-incoming' : l === 'Outbound' ? 'legend-outbound' : undefined}>{l}</span></div>)}</div>
        {incoming || outgoing ? <div className="chart-area" role="group" aria-label={`${typeof period === 'string' ? period : periodRangeLabel(period, true)} inventory movements`}>
          <div className="chart-axis" aria-hidden="true">{[1, .8, .6, .4, .2, 0].map(v=><span key={v}>{format(Math.round(max * v))}</span>)}</div>
          <div className="chart-plot">{periodBars.map(bar=><div className={`chart-group${dismissedTooltip === bar.label ? ' is-tooltip-dismissed' : ''}`} key={bar.label} tabIndex={0} role="group" aria-label={`${bar.label}: ${bar.incoming.toLocaleString('en-US')} incoming, ${bar.outgoing.toLocaleString('en-US')} outbound`} aria-describedby={`chart-tooltip-${bar.label}`} onMouseEnter={() => setDismissedTooltip(null)} onFocus={() => setDismissedTooltip(null)} onKeyDown={event => { if (event.key === 'Escape') setDismissedTooltip(bar.label) }}><div className="chart-pair"><div className="chart-track"><div className="chart-bar incoming" style={{height:`${bar.incoming/max*100}%`}} /></div><div className="chart-track"><div className="chart-bar outgoing" style={{height:`${bar.outgoing/max*100}%`}} /></div></div><ChartTooltip id={`chart-tooltip-${bar.label}`} label={bar.detail} incoming={bar.incoming} outbound={bar.outgoing} /></div>)}</div>
          <div className="chart-months" aria-hidden="true">{periodBars.map(bar=><span key={bar.label}>{bar.label}</span>)}</div>
        </div> : <EmptyState illustration="chart" title="No movement data for this range" description="Choose a different date range to see inbound and outbound activity." />}
      </div>
      {recentMovements}
      </div>
      </div>
    </SectionCard>
    <SectionCard className="shipments-section"><SectionCardTitle icon={truckIcon} hasChevron isExpanded={isShipmentsExpanded} controlsId={shipmentsId} onToggle={() => setIsShipmentsExpanded(expanded => !expanded)} action={<Badge>{shipmentsDemo ? 0 : 4}</Badge>}>Shipments On Road</SectionCardTitle>
      <div id={shipmentsId} className="section-disclosure" inert={!isShipmentsExpanded} aria-hidden={!isShipmentsExpanded || undefined}><div className="section-disclosure-body"><div id={shipmentPreview.listId} className="shipments-content">{!shipmentsDemo && shipments.length ? <><div className="shipments-summary"><span>3 Active　/　1 Delivered</span><Button hierarchy="primary" appearance="ghost" className="accent-action" onClick={onOpenShipments}>View All</Button></div>{shipmentPreview.items.map(shipment => <ShipmentCard key={shipment.id} shipment={shipment} />)}{shipmentPreview.toggle}</> : <div className="empty-state-region"><EmptyState illustration="shipments" title="No shipments on the road" /></div>}</div></div></div>
    </SectionCard>
  </div>
}

