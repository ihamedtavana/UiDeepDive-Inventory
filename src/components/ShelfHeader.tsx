import { Button } from './Button'
import { Dropdown } from './Dropdown'
import { Tab } from './Tab'
import { TabButton } from './TabButton'
import { SHELF_CATALOG } from './inventoryCatalog'
import { inventorySummary, type StockDelivery } from './stockInventory'
import './ShelfHeader.css'

type ShelfHeaderProps = {
  isDetail?: boolean
  id: string
  shelf: string
  warehouse: string
  deliveries: StockDelivery[]
  context?: string
  shelfTitle?: string
  shelfStatuses?: Readonly<Record<string, 'success' | 'warning' | 'error'>>
  onBack: () => void
  onSection: (section: string) => void
  onShelf: (shelf: string) => void
}

export function ShelfHeader({ id, shelf, warehouse, deliveries, context, shelfTitle, shelfStatuses, onBack, onSection, onShelf, isDetail = false }: ShelfHeaderProps) {
  const current = SHELF_CATALOG.find(item => item.code === shelf)!
  const section = shelf[0]
  return <header className="shelf-header">
    <Button onClick={onBack}><span className="icon shelf-back-arrow" aria-hidden="true" />All shelves</Button>
    <div className="shelf-header-title"><span className="shelf-icon"><img className="shelf-header-icon" src={current.icon} alt="" /></span>
      <div className="shelf-header-text"><p>{context ?? (isDetail ? `Shelf ${shelf} \u00b7 ${current.description}` : `${warehouse} \u00b7 Section ${section}`)}</p><h3 id={id} tabIndex={isDetail ? -1 : undefined} aria-label={`Shelf ${shelf} \u00b7 ${current.category}`}>{shelfTitle ?? (isDetail ? current.category : `Shelf ${shelf} \u00b7 ${current.category}`)}</h3></div>
    </div>
    {!isDetail && <div className="shelf-navigation">
      <Dropdown label="Section" value={section} options={['A', 'B', 'C'].map(value => ({ value, label: `Section ${value}` }))} onChange={onSection} />
      <Tab label="Select shelf">{SHELF_CATALOG.filter(item => item.code.startsWith(section)).map(item => {
        const summary = inventorySummary(deliveries, warehouse, item.code)
        const tone = shelfStatuses?.[item.code] ?? (summary.out ? 'error' : summary.low ? 'warning' : 'success')
        const status = { error: 'Out of stock', warning: 'Low stock', success: 'In stock' }[tone]
        return <TabButton key={item.code} isSelected={item.code === shelf} onClick={() => onShelf(item.code)}
          badge={<i className={`status status--${tone}`} aria-hidden="true" />}>
          {item.code}{shelfStatuses && <span className="visually-hidden">, {status}</span>}
        </TabButton>
      })}</Tab>
    </div>}
  </header>
}
