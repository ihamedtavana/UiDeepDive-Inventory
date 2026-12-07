import { BinPicker } from './BinPicker'
import { Dropdown } from './Dropdown'
import { SectionCardTitle } from './SectionCardTitle'
import { SHELF_CATALOG } from './inventoryCatalog'
import { warehouseCatalog } from './warehouseCatalog'
import { shelfLabel, type StockBin, type Allocation } from './stockInventory'
import location from '../assets/stock-send-01.svg'
import building from '../assets/stock-building-02.svg'
import shelfIcon from '../assets/stock-layers-three-01.svg'
import styles from './AddStockPanel.module.css'

const warehouseOptions = warehouseCatalog.map(({ name, location, shelves }) => ({ value: name, label: name, description: `${location} · ${shelves} shelves`, icon: building }))
const shelfOptions = SHELF_CATALOG.map(({ code, icon }) => ({ value: code, label: shelfLabel(code), group: `Zone ${code[0]}`, icon }))

type StockDestinationProps = {
  warehouse: string
  shelf: string
  defaultBin: string
  bins: StockBin[]
  selected: string[]
  allocations: Allocation[]
  remaining: number
  hasError: boolean
  isSplit: boolean
  onWarehouse: (value: string) => void
  onShelf: (value: string) => void
  onBin: (bin: string) => void
}

export function StockDestination({ warehouse, shelf, defaultBin, bins, selected, allocations, remaining, hasError, isSplit, onWarehouse, onShelf, onBin }: StockDestinationProps) {
  return <section className={styles.card}>
    <SectionCardTitle icon={location} variant="compact" isIconTinted>Destination</SectionCardTitle>
    <div className={styles.fields}>
      <div className={styles.dropdownField}>Warehouse<Dropdown label="Warehouse" leadingIcon={building} popupSize="wide" sectionLabel={`${warehouseOptions.length} warehouses`}
        value={warehouse} options={warehouseOptions} onChange={onWarehouse} /></div>
      <div className={styles.dropdownField}>Shelf<Dropdown label="Shelf" leadingIcon={shelfIcon} popupSize="wide" popupAlignment="end" searchPlaceholder="Search shelves…"
        value={shelf} options={shelfOptions} emptyIcon="shelves" onChange={onShelf} /></div>
      <BinPicker shelf={shelfLabel(shelf)} defaultBin={defaultBin} bins={bins} selected={selected} allocations={allocations} remaining={remaining} hasError={hasError} isSplit={isSplit} onSelect={onBin} />
    </div>
  </section>
}
