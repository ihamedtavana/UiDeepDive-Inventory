import { useEffect, useId, useRef, useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { Dropdown } from './Dropdown'
import { FocusRing } from './FocusRing'
import { TabButton } from './TabButton'
import { useAnchoredPopover } from './useAnchoredPopover'
import filterIcon from '../assets/products-filter.svg'
import shelfIcon from '../assets/filter-shelf.svg'
import supplierIcon from '../assets/filter-supplier.svg'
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
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState(filters)
  const filterCount = Object.values(productFilterLabels(filters)).filter(Boolean).length
  const draftCount = Object.values(productFilterLabels(draft)).filter(Boolean).length
  const isRangeInvalid = [draft.minimum, draft.maximum].some(value => value !== '' && (!Number.isSafeInteger(Number(value)) || Number(value) < 0))
    || (draft.maximum !== '' && Number(draft.minimum) > Number(draft.maximum))
  const count = isRangeInvalid ? 0 : countMatches(draft)

  useAnchoredPopover(isOpen, trigger, panel, 'start', 'md')
  useEffect(() => {
    if (!isOpen) return
    heading.current?.focus({ preventScroll: true })
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [isOpen])

  function close() {
    setIsOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function update(values: Partial<ProductFilterValues>) {
    setDraft(current => ({ ...current, ...values }))
  }

  return <div className="product-filter" ref={root}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false) }}
    onKeyDown={event => { if (event.key === 'Escape' && isOpen) { event.stopPropagation(); close() } }}>
    <Button ref={trigger} leadingIcon={filterIcon} aria-expanded={isOpen} aria-haspopup="dialog" aria-controls={isOpen ? id : undefined}
      onClick={() => { if (isOpen) close(); else { setDraft(filters); setIsOpen(true) } }}>
      Filter{filterCount ? ` · ${filterCount}` : ''}
    </Button>
    {isOpen && <div className="product-filter-panel" id={id} ref={panel} popover="manual" data-anchored-popover="" role="dialog" aria-labelledby={`${id}-label`}>
      <div className="product-filter-fields">
        <header><h3 id={`${id}-label`} ref={heading} tabIndex={-1}>Filters</h3>{draftCount > 0 && <Badge tone="brand">{draftCount} active</Badge>}</header>
        <fieldset><legend>Category</legend><div className="product-filter-options">
          {categories.map(({ name, count }) => <Button key={name} className="product-category-filter" aria-pressed={draft.categories.includes(name)}
            onClick={() => update({ categories: toggleValue(draft.categories, name) })}>{draft.categories.includes(name) && <span aria-hidden="true">✓</span>}{name === 'Cooling Systems' ? 'Cooling' : name} · {count}</Button>)}
        </div></fieldset>
        <fieldset><legend>Stock status</legend><div className="product-filter-options">
          {stockOptions.map(status => <label className="product-filter-check" key={status}>
            <input type="checkbox" checked={draft.stock.includes(status)} onChange={() => update({ stock: toggleValue(draft.stock, status) })} />
            {status === 'In Stock' ? 'In stock' : status}
          </label>)}
        </div></fieldset>
        <fieldset><legend>Location &amp; supplier</legend><div className="product-filter-location">
          <div>Shelf / bin<Dropdown label="Shelf or bin" leadingIcon={shelfIcon} value={draft.location}
            options={[{ value: '', label: 'All shelves' }, ...locations.map(value => ({ value, label: value }))]}
            onChange={location => update({ location })} /></div>
          <div>Supplier<Dropdown label="Supplier" leadingIcon={supplierIcon} value={draft.supplier}
            options={[{ value: '', label: 'All suppliers' }, ...suppliers.map(value => ({ value, label: value }))]}
            onChange={supplier => update({ supplier })} /></div>
        </div></fieldset>
        <fieldset><legend>Stock range (units)</legend><div className="product-filter-range">
          {(['minimum', 'maximum'] as const).map((key, index) => <label key={key}>{index ? 'Max' : 'Min'}
            <span className="product-search"><input type="number" min="0" step="1" value={draft[key]}
              aria-invalid={isRangeInvalid || undefined} aria-describedby={isRangeInvalid ? `${id}-range-error` : undefined}
              onChange={event => update({ [key]: event.target.value })} /><FocusRing /></span>
          </label>)}
        </div>{isRangeInvalid && <p id={`${id}-range-error`}>Enter whole numbers with a maximum at least as large as the minimum.</p>}</fieldset>
        <fieldset><legend>Product status</legend><div className="product-filters product-filter-status" role="group" aria-label="Product status">
          {productStates.map(status => <TabButton key={status} isSelected={draft.status === status} onClick={() => update({ status })}>{status}</TabButton>)}
        </div></fieldset>
      </div>
      <footer><Button appearance="ghost" onClick={() => setDraft(emptyProductFilters)}>Clear all</Button>
        <Button hierarchy="primary" disabled={isRangeInvalid} onClick={() => { onApply(draft); close() }}>Show {count} {count === 1 ? 'product' : 'products'}</Button></footer>
    </div>}
  </div>
}
