import { useEffect, useId, useRef } from 'react'
import { Badge } from './Badge'
import { BinCard } from './BinCard'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { ShelfHeader } from './ShelfHeader'
import { ShelfSummary } from './ShelfSummary'
import { inventorySummary, type StockDelivery, type StockProduct } from './stockInventory'
import './ShelfSection.css'

type ShelfSectionProps = {
  shelf: string
  warehouse: string
  deliveries: StockDelivery[]
  onBack: () => void
  onShelf: (shelf: string) => void
  isDetail?: boolean
  onAddStock: (product: StockProduct) => void
  onOpenBin?: (id: string) => void
}

export function ShelfSection({ shelf, warehouse, deliveries, onBack, onShelf, onAddStock, onOpenBin, isDetail = false }: ShelfSectionProps) {
  const headingId = useId()
  useEffect(() => { if (isDetail) document.getElementById(headingId)?.focus({ preventScroll: true }) }, [isDetail, headingId, shelf])
  const remembered = useRef<Record<string, string>>({ A: 'A1', B: 'B1', C: 'C1' })
  const binsId = useId()
  const [demo] = useDemoScenario('Shelf bins', 'No bins', { targetId: binsId })
  const summary = inventorySummary(deliveries, warehouse, shelf)
  const selectShelf = (code: string) => { remembered.current[code[0]] = code; onShelf(code) }

  return <section className={`shelf-section${isDetail ? ' shelf-section--detail' : ''}`} aria-labelledby={headingId}>
    <ShelfHeader isDetail={isDetail} id={headingId} shelf={shelf} warehouse={warehouse} deliveries={deliveries} onBack={onBack}
      onShelf={selectShelf} onSection={section => selectShelf(remembered.current[section])} />
    <ShelfSummary summary={summary} />
    {!demo && summary.bins.length ? <div id={binsId} className="shelf-bin-grid" key={shelf}>
      {[3, 2, 1].map(level => <div className="shelf-level" key={level}>
        <span className="shelf-level-label">L{level}</span>
        <div className="shelf-level-bins">{summary.bins.filter(bin => bin.id.includes(`-L${level}-`)).map(bin => {
          const status = bin.used === 0 ? { tone: 'error', label: 'Out of stock' } as const
            : bin.used < bin.product.minimum ? { tone: 'warning', label: 'Low stock' } as const
            : bin.used === 24 ? { tone: 'neutral', label: 'Full' } as const : { tone: 'success', label: 'In stock' } as const
          return <BinCard key={bin.id} bin={bin.id} product={bin.product} quantity={bin.used} contents={bin.contents}
            badge={<Badge tone={status.tone}>{status.label}</Badge>} onClick={() => onOpenBin ? onOpenBin(bin.id) : onAddStock({ ...bin.product, defaultBin: bin.id })} />
        })}</div>
      </div>)}
    </div> : <div id={binsId} className="empty-state-region"><EmptyState illustration="bins" title={`No bins on Shelf ${shelf} yet`} /></div>}
  </section>
}
