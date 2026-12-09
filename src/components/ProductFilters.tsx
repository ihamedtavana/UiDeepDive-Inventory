import { useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { AddStockDrawer } from './AddStockDrawer'
import { Badge } from './Badge'
import { Button } from './Button'
import { Dropdown } from './Dropdown'
import { InputField } from './InputField'
import { useDemoScenario } from './demoScenarios'
import { OverlayHeader } from './OverlayHeader'
import { Tab } from './Tab'
import filterIcon from '../assets/products-filter.svg'
import shelfIcon from '../assets/filter-shelf.svg'
import supplierIcon from '../assets/filter-supplier.svg'
import closeIcon from '../assets/overlay-close.svg'
import styles from './AddStockPanel.module.css'
import './ProductFilters.css'

export const stockOptions = ['In Stock', 'Low', 'Out'] as const
const productStates = ['All', 'Active', 'Inactive'] as const
export type StockStatus = typeof stockOptions[number]

export type ProductFilterValues = {
  categories: string[]
  stock: StockStatus[]
  location: string
  supplier: string
  minimum: string
  maximum: string
  status: typeof productStates[number]
}

export const emptyProductFilters: ProductFilterValues = {
  categories: [], stock: [], location: '', supplier: '', minimum: '', maximum: '', status: 'All',
}
export const productFilterKeys = ['categories', 'stock', 'location', 'supplier', 'minimum', 'status'] as const

export function productFilterLabels(filters: ProductFilterValues) {
  return {
    categories: filters.categories.length ? `Category: ${filters.categories.join(', ')}` : '',
    stock: filters.stock.length ? `Stock: ${filters.stock.join(', ')}` : '',
    location: filters.location ? `Shelf / bin: ${filters.location}` : '',
    supplier: filters.supplier ? `Supplier: ${filters.supplier}` : '',
    minimum: filters.minimum || filters.maximum ? `Units: ${filters.minimum || '0'}–${filters.maximum || '∞'}` : '',
    status: filters.status === 'All' ? '' : `Product status: ${filters.status}`,
  }
}

function toggleValue<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter(item => item !== value) : [...values, value]
}

function activeCount(filters: ProductFilterValues) {
  return filters.categories.length + filters.stock.length
    + [filters.location, filters.supplier, filters.minimum || filters.maximum, filters.status !== 'All'].filter(Boolean).length
}

type Props = {
  filters: ProductFilterValues
  categories: { name: string; count: number }[]
  locations: string[]
  suppliers: string[]
  countMatches: (filters: ProductFilterValues) => number
  onApply: (filters: ProductFilterValues) => void
}

export function ProductFilters({ filters, categories, locations, suppliers, countMatches, onApply }: Props) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [demo, resetDemo] = useDemoScenario('Product filters', 'Invalid minimum|Invalid maximum|No matching products', { scope: id, isVisible: isOpen })
  const [draft, setDraft] = useState(filters)
  const filterCount = activeCount(filters)
  const draftCount = activeCount(draft)
  const isInvalidAmount = (value: string) => value !== '' && (!Number.isSafeInteger(Number(value)) || Number(value) < 0)
  const isMinimumInvalid = isInvalidAmount(draft.minimum)
  const isMaximumInvalid = isInvalidAmount(draft.maximum) || (draft.maximum !== '' && Number(draft.minimum) > Number(draft.maximum))
  const isRangeInvalid = isMinimumInvalid || isMaximumInvalid
  const count = isRangeInvalid ? 0 : countMatches(draft)

  function update(values: Partial<ProductFilterValues>) {
    setDraft(current => ({ ...current, ...values }))
  }

  return <>
    <Button leadingIcon={filterIcon} aria-expanded={isOpen} aria-haspopup="dialog"
      onClick={() => { setDraft(filters); setIsOpen(true) }}>
      Filter{filterCount ? ` · ${filterCount}` : ''}
    </Button>
    {isOpen && createPortal(<AddStockDrawer titleId={id} variant="modal" className="product-filter-panel inventory-flow-modal" isBusy={false} onClose={() => setIsOpen(false)}>{close => <>
      <OverlayHeader id={id} title="Filters"
        badge={draftCount > 0 && <Badge tone="brand">{draftCount} active</Badge>} closeIcon={closeIcon} onClose={close} />
      <div className={`${styles.body} product-filter-fields`}>
        <fieldset><legend>Category</legend><div className="product-filter-options">
          {categories.map(({ name, count }) => <Button key={name} className="product-category-filter" aria-pressed={draft.categories.includes(name)}
            onClick={() => update({ categories: toggleValue(draft.categories, name) })}>{draft.categories.includes(name) && <span className="product-category-check" aria-hidden="true" />}{name === 'Cooling Systems' ? 'Cooling' : name} · {count}</Button>)}
        </div></fieldset>
        <fieldset><legend>Stock status</legend><div className="product-filter-options product-filter-stock">
          {stockOptions.map(status => <label className="product-filter-check" key={status}>
            <input type="checkbox" checked={draft.stock.includes(status)} onChange={() => update({ stock: toggleValue(draft.stock, status) })} />
            {status === 'In Stock' ? 'In stock' : status}
          </label>)}
        </div></fieldset>
        <fieldset><legend>Location &amp; supplier</legend><div className="product-filter-location">
          <Dropdown hasLabel label="Shelf / bin" searchPlaceholder="Search shelves or bins…" emptyIcon="shelves" leadingIcon={shelfIcon} value={draft.location}
            options={[{ value: '', label: 'All shelves' }, ...locations.map(value => ({ value, label: value }))]}
            onChange={location => update({ location })} />
          <Dropdown hasLabel label="Supplier" leadingIcon={supplierIcon} value={draft.supplier}
            options={[{ value: '', label: 'All suppliers' }, ...suppliers.map(value => ({ value, label: value }))]}
            onChange={supplier => update({ supplier })} />
        </div></fieldset>
        <fieldset><legend>Stock range (units)</legend><div className="product-filter-range">
          <InputField label="Min" type="number" min={0} step={1} value={draft.minimum} onChange={event => update({ minimum: event.target.value })}
            error={isMinimumInvalid || demo === 'Invalid minimum' ? 'Enter a whole number of zero or more.' : undefined} />
          <InputField label="Max" type="number" min={0} step={1} value={draft.maximum} onChange={event => update({ maximum: event.target.value })}
            error={isMaximumInvalid || demo === 'Invalid maximum' ? 'Enter a whole number at least as large as the minimum.' : undefined} />
        </div></fieldset>
        <fieldset><legend>Product status</legend><div className="product-filter-status">
          <Tab label="Product status" options={productStates.map(label => ({ label }))} selected={draft.status}
            onChangeSelection={status => { if (status === 'All' || status === 'Active' || status === 'Inactive') update({ status }) }} />
        </div></fieldset>
      </div>
      <footer className={styles.footer}><Button size="medium" appearance="ghost" onClick={() => setDraft(emptyProductFilters)}>Clear all</Button>
        <span className={styles.footerHint}>Filters apply when you click Show</span>
        <Button size="medium" onClick={close}>Cancel</Button>
        <Button size="medium" hierarchy="primary" disabled={isRangeInvalid || demo === 'Invalid minimum' || demo === 'Invalid maximum'} onClick={() => { if (demo) { resetDemo(); return } onApply(draft); close() }}>Show {demo === 'No matching products' ? 0 : count} {demo !== 'No matching products' && count === 1 ? 'product' : 'products'}</Button></footer>
    </>}</AddStockDrawer>, document.body)}
  </>
}
