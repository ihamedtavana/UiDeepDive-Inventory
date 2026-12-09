import { BinPicker } from './BinPicker'
import { Dropdown, type DropdownItem } from './Dropdown'
import { SectionCardTitle } from './SectionCardTitle'
import { SHELF_CATALOG } from './inventoryCatalog'
import { warehouseCatalog } from './warehouseCatalog'
import { shelfLabel, type StockBin, type Allocation } from './stockInventory'
import location from '../assets/stock-send-01.svg'
import building from '../assets/empty-illustrations/suppliers-building07.svg'
import shelfIcon from '../assets/stock-layers-three-01.svg'
import flagUS from '../assets/flag-us.png'
import flagDE from '../assets/flag-de.png'
import flagUK from '../assets/flag-uk.png'
import flagJP from '../assets/flag-jp.png'
import flagSA from '../assets/flag-sa.png'
import styles from './AddStockPanel.module.css'

const flags = new Map([['nyc', flagUS], ['fra', flagDE], ['lon', flagUK], ['tyo', flagJP], ['ruh', flagSA]])
const countryCodes = new Map([['nyc', 'US'], ['fra', 'DE'], ['lon', 'UK'], ['tyo', 'JP'], ['ruh', 'SA']])
const warehouseOptions = warehouseCatalog.map<DropdownItem>(({ id, name, city, location, shelves, isDisabled }) => {
  const image = flags.get(id)
  const country = countryCodes.get(id)
  return { value: name, label: name, description: `${country ? `${city}, ${country}` : location} · ${shelves} shelves`, keywords: location, image, leading: 'Flag', icon: image ? undefined : building, isDisabled }
})
const shelfOptions = SHELF_CATALOG.map(({ code }) => ({ value: code, label: shelfLabel(code), group: `Zone ${code[0]}`, icon: shelfIcon }))

type StockDestinationProps = {
  isVisible?: boolean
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

export function StockDestination({ isVisible, warehouse, shelf, defaultBin, bins, selected, allocations, remaining, hasError, isSplit, onWarehouse, onShelf, onBin }: StockDestinationProps) {
  return <section className={styles.card}>
    <SectionCardTitle icon={location} variant="compact" isIconTinted>Destination</SectionCardTitle>
    <div className={styles.fields}>
      <Dropdown hasLabel label="Warehouse" leadingIcon={building} optionType="Icon box" searchPlaceholder="Search warehouses…" emptyIcon="warehouses"
        value={warehouse} options={warehouseOptions} emptyMessage={query => query ? `No warehouse named “${query}”` : 'No warehouses available'}
        emptyDescription="Try another name or city." onChange={onWarehouse} />
      <Dropdown hasLabel label="Shelf" leadingIcon={shelfIcon} optionType="Simple" popupAlignment="end" searchPlaceholder="Search shelves…"
        value={shelf} options={shelfOptions} emptyIcon="shelves" emptyMessage={query => query ? `No shelves match “${query}”` : 'No shelves available'}
        emptyDescription="Check the shelf code." onChange={onShelf} />
      <BinPicker isVisible={isVisible} shelf={shelfLabel(shelf)} defaultBin={defaultBin} bins={bins} selected={selected} allocations={allocations} remaining={remaining} hasError={hasError} isSplit={isSplit} onSelect={onBin} />
    </div>
  </section>
}
