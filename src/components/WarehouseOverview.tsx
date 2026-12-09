import { useId, useState } from 'react'
import { SectionCard } from './SectionCard'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { SectionCardTitle } from './SectionCardTitle'
import { PercentageContainer } from './PercentageContainer'
import { ShelfCard } from './ShelfCard'
import { useDashboardLayout } from './useDashboardLayout'
import { useListPreview } from './useListPreview'
import { NeedsRestock } from './NeedsRestock'
import { SHELF_CATALOG } from './inventoryCatalog'
import { inventorySummary, type StockDelivery, type StockProduct } from './stockInventory'
import home from '../assets/imgHome02.svg'

export function WarehouseOverview({ warehouse, deliveries, onAddStock, onViewShelf }: { onViewShelf: (shelf: string) => void; warehouse: string; deliveries: StockDelivery[]; onAddStock: (product: StockProduct) => void }) {
  const [isExpanded, setIsExpanded] = useState(true)
  const contentId = useId()
  const total = inventorySummary(deliveries, warehouse)
  const shelvesId = useId()
  const [demo] = useDemoScenario('Warehouse shelves', 'No shelves', { isVisible: isExpanded, targetId: shelvesId })
  const shelves = demo ? [] : SHELF_CATALOG.map(shelf => {
    const summary = inventorySummary(deliveries, warehouse, shelf.code)
    const hasHealthyStock = summary.inStock + summary.full >= summary.bins.length / 2
    return { ...shelf, summary, hasHealthyStock }
  })
  const healthy = shelves.filter(({ hasHealthyStock }) => hasHealthyStock).length
  const restock = shelves.length - healthy
  const low = shelves.filter(({ summary, hasHealthyStock }) => summary.used > 0 && !hasHealthyStock).length

  const layout = useDashboardLayout()
  const limit = layout === 'mobile' ? 2 : layout === 'tablet' ? 4 : Infinity
  const preview = useListPreview(shelves, limit, 'shelves')
  const needsRestock = <NeedsRestock isVisible={layout !== 'desktop' || isExpanded} limit={limit} warehouse={warehouse} deliveries={deliveries} onAddStock={onAddStock} />

  return <>{layout !== 'desktop' && needsRestock}
    <SectionCard className="warehouse-overview">
    <SectionCardTitle icon={home} hasChevron isExpanded={isExpanded} controlsId={contentId} onToggle={() => setIsExpanded(expanded => !expanded)}>Warehouse Overview</SectionCardTitle>
    <div id={contentId} className="section-disclosure" inert={!isExpanded} aria-hidden={!isExpanded || undefined}>
      <div className="section-disclosure-body">
        <div className="warehouse-overview-content" id={shelvesId}>
          <div className="shelf-summary">{[[String(shelves.length), 'Total shelves'], [String(healthy), 'In Stock'], [String(restock), 'Restock Needed'], [String(low), 'Low Stock']].map(([value, label], index) =>
            <div className="summary-stat" key={label}><strong>{value}</strong><span>{index > 0 && <i className={`status status--${index === 1 ? 'success' : index === 2 ? 'warning' : 'error'}`} />}{label}</span></div>)}
            <div className="summary-capacity"><div><strong>{total.percentage}%</strong><span>Capacity Used</span></div><PercentageContainer percentage={total.percentage} /></div>
          </div>
          {shelves.length ? <div className="shelf-grid" id={preview.listId}>{preview.items.map(({ summary, hasHealthyStock, ...shelf }) => {
            const reserved = summary.bins.reduce((sum, bin) => sum + Math.min(bin.used, Math.floor(bin.product.initial / 6)), 0)
            return <ShelfCard key={shelf.code} onViewShelf={() => onViewShelf(shelf.code)} shelf={{
              ...shelf, name: shelf.category,
              percentage: summary.percentage,
              available: String(summary.used - reserved), out: String(summary.out), reserved: String(reserved),
              status: summary.used === 0 ? 'out' : !hasHealthyStock ? 'low' : undefined,
            }} />
          })}</div> : <EmptyState illustration="shelves" title="No shelves in this warehouse yet" />}
          {preview.toggle}
        </div>
        {layout === 'desktop' && needsRestock}
      </div>
    </div>
  </SectionCard></>
}
