import { useId, useState } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { Button } from './Button'
import { ShelfCard, type Shelf } from './ShelfCard'
import { ShelfSummary } from './ShelfSummary'
import { inventorySummary, WAREHOUSES } from './stockInventory'
import graphicsIcon from '../assets/wh1_imgGraphicsCard.svg'
import './ShelfSection.css'

const stock = { icon: graphicsIcon, percentage: 25, available: '1,921', out: '90', reserved: '180' }
export const shelfCardExamples = [
  { ...stock, code: 'A1', name: 'Graphics Cards', description: 'NVIDIA / AMD Series', caption: 'Shelf Card · default' },
  { ...stock, code: 'A2', name: 'Processors', description: 'Intel / AMD Series', caption: 'Shelf Card · other label' },
] as const

export function ShelfCardPreview() {
  const id = useId()
  const drawerTitleId = `${id}-shelf`
  const [selected, setSelected] = useState<Shelf | null>(null)

  return <>
    <div className="shelf-card-docs-preview">
      {shelfCardExamples.map(shelf => <figure key={shelf.code}>
        <ShelfCard shelf={shelf} headingId={`${id}-${shelf.code}`} variant="documentation" onViewShelf={() => setSelected(shelf)} />
        <figcaption>{shelf.caption}</figcaption>
      </figure>)}
    </div>
    {selected && <AddStockDrawer titleId={drawerTitleId} isBusy={false} onClose={() => setSelected(null)}>
      {close => <div className="shelf-card-docs-drawer">
        <h2 id={drawerTitleId}>{selected.name}</h2>
        <ShelfSummary summary={inventorySummary([], WAREHOUSES[0], selected.code)} />
        <Button onClick={close}>Close</Button>
      </div>}
    </AddStockDrawer>}
  </>
}
