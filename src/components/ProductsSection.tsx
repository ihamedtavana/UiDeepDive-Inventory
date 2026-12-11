import type { Period } from './dashboardPeriod'
import { useId, useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { FocusRing } from './FocusRing'
import { Pagination } from './Pagination'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { ProductIdentity } from './ProductIdentity'
import { ProductActions, type ProductAction } from './ProductActions'
import { emptyProductFilters, ProductFilters, productFilterKeys, productFilterLabels, stockOptions, type ProductFilterValues, type StockStatus } from './ProductFilters'
import { TabButton } from './TabButton'
import { SHELF_CATALOG, warehouseProducts, type InventoryProduct } from './inventoryCatalog'
import { incomingStock, stockCount, type StockDelivery, type StockProduct } from './stockInventory'
import productIcon from '../assets/remaining2_imgPackage.svg'
import searchIcon from '../assets/remaining2_imgSearchMd.svg'

type Product = InventoryProduct & { bin: string; stock: number; reserved: number; incoming: number; isActive: boolean; suppliers: Set<string>; locations: Set<string> }
const featured = ['GPU-0111', 'MBD-0105', 'GPU-0107', 'MBD-0104', 'RAM-0106']
const filters = ['All', ...stockOptions] as const
type Filter = typeof filters[number]
const sortableColumns = [['name', 'Product'], ['sku', 'SKU & Bin'], ['stock', 'Stock'], ['reserved', 'Reserved'], ['incoming', 'Incoming']] as const
type SortColumn = typeof sortableColumns[number][0]
const pageSize = 5
function stockStatus(product: Product): StockStatus {
  return product.stock === 0 ? 'Out' : product.stock < product.minimum ? 'Low' : 'In Stock'
}

export function ProductsSection({ warehouse, deliveries, onAddStock, onAddProduct, onProductAction, shelf, initialQuery = '' }: { initialQuery?: string; shelf?: string; period: Period; warehouse: string; deliveries: StockDelivery[]; onAddStock: (product: StockProduct) => void; onAddProduct?: () => void; onProductAction?: (action: ProductAction, product: InventoryProduct) => void }) {
  const catalog = warehouseProducts(warehouse)
  const productsById = new Map(catalog.map(product => [product.stockId, product]))
  const products = [...featured.flatMap(sku => catalog.filter(product => product.stockId === sku)), ...catalog.filter(product => !featured.includes(product.stockId))]
  const periodProducts: Product[] = products.filter(product => !shelf || product.shelf === shelf).map(product => {
    const stock = stockCount(deliveries, product.stockId, warehouse)
    const productDeliveries = deliveries.filter(delivery => delivery.sku === product.stockId && delivery.warehouse === warehouse)
    const allocations = productDeliveries.flatMap(delivery => delivery.allocations)
    const suppliers = new Set([product.supplier ?? '', ...productDeliveries.map(delivery => delivery.details.supplier.trim())].filter(Boolean))
    const locations = new Set([product.defaultBin, ...allocations.map(allocation => allocation.bin)])
    return { ...product, stock, bin: product.defaultBin, reserved: Math.min(stock, Math.floor(product.initial / 6)), incoming: incomingStock(product, allocations), isActive: product.isActive ?? (stock > 0 && product.sku !== 'RAM-0112'), suppliers, locations }
  })
  const [query, setQuery] = useState(initialQuery)
  const [filter, setFilter] = useState<Filter>('All')
  const [advancedFilters, setAdvancedFilters] = useState(emptyProductFilters)
  const [sort, setSort] = useState<{ column: SortColumn; direction: 'ascending' | 'descending' }>()
  const [page, setPage] = useState(1)
  const queryText = query.trim().toLowerCase()
  const matches = (values: ProductFilterValues) => periodProducts.filter(p =>
    (filter === 'All' || stockStatus(p) === filter)
    && `${p.name} ${p.sku} ${[...p.locations].join(' ')}`.toLowerCase().includes(queryText)
    && (!values.categories.length || values.categories.includes(p.category))
    && (!values.stock.length || values.stock.includes(stockStatus(p)))
    && (!values.location || [...p.locations].some(bin => bin === values.location || bin.startsWith(`${values.location}-`)))
    && (!values.supplier || p.suppliers.has(values.supplier))
    && (!values.minimum || p.stock >= Number(values.minimum))
    && (!values.maximum || p.stock <= Number(values.maximum))
    && (values.status === 'All' || p.isActive === (values.status === 'Active')))
  const productsId = useId()
  const searchId = `${productsId}-search`
  const [demo] = useDemoScenario('Products', 'No products|No matching products', { targetId: productsId })
  const [searchDemo] = useDemoScenario('Search products', 'Field hover', { targetId: searchId })
  const filtered = demo ? [] : matches(advancedFilters)
  const hasProducts = demo === 'No products' ? false : demo === 'No matching products' || periodProducts.length > 0
  if (sort) filtered.sort((a, b) => {
    const left = a[sort.column]
    const right = b[sort.column]
    const difference = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), 'en', { numeric: true })
    return sort.direction === 'ascending' ? difference : -difference
  })
  const pageCount = Math.ceil(filtered.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(number => number === 1 || number === pageCount || Math.abs(number - currentPage) <= 1)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const filterLabels = productFilterLabels(advancedFilters)
  const appliedKeys = productFilterKeys.filter(key => filterLabels[key])
  const categories = SHELF_CATALOG.map(({ category: name }) => ({ name, count: periodProducts.filter(product => product.category === name).length })).filter(category => category.count > 0)
  const locations = [...new Set(periodProducts.flatMap(product => [...product.locations].flatMap(bin => [bin.split('-')[0], bin])))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const suppliers = [...new Set(periodProducts.flatMap(product => [...product.suppliers]))].sort()
  const apply = (values: ProductFilterValues) => { setAdvancedFilters(values); setPage(1) }
  const toggleSort = (column: SortColumn) => {
    setSort(current => current?.column !== column ? { column, direction: 'ascending' }
      : current.direction === 'ascending' ? { column, direction: 'descending' } : undefined)
    setPage(1)
  }
  return <SectionCard id={productsId} className="products-section">
    <SectionCardTitle icon={productIcon} action={<div className="products-controls">
      <label id={searchId} className="product-search" data-hover-preview={searchDemo === 'Field hover' || undefined}><img className="icon" src={searchIcon} alt="" /><input aria-label="Search products" placeholder="Search SKU, bin…" value={query} onChange={e => { setQuery(e.target.value); setPage(1) }} /><FocusRing /></label>
      <ProductFilters filters={advancedFilters} categories={categories} locations={locations}
        suppliers={suppliers} countMatches={values => matches(values).length} onApply={apply} />
      <div className="product-filters" role="group" aria-label="Filter products by stock">{filters.map(option => <TabButton key={option} isSelected={filter === option} onClick={() => { setFilter(option); setPage(1) }}>{`${option} · ${option === 'All' ? periodProducts.length : periodProducts.filter(p => stockStatus(p) === option).length}`}</TabButton>)}</div>
      <Button hierarchy="primary" className="table-action" onClick={onAddProduct}>Add product</Button>
    </div>}>{shelf ? `Products · Shelf ${shelf}` : 'Products'}</SectionCardTitle>
    <div className="table-wrap"><table className="data-table products-table">
      <thead><tr>{sortableColumns.map(([column, label]) => {
        const direction = sort?.column === column ? sort.direction : undefined
        return <th key={column} scope="col" aria-sort={direction}><Button appearance="ghost" className="product-sort" aria-pressed={Boolean(direction)} onClick={() => toggleSort(column)}>{label} <span aria-hidden="true">{direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕'}</span></Button></th>
      })}<th scope="col">Stock status</th><th scope="col">Product status</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead>
      <tbody>
      {appliedKeys.length > 0 && <tr className="product-filter-row"><td colSpan={8}><div className="product-applied-filters">
        {appliedKeys.map(key => <Button key={key} aria-label={`Remove ${filterLabels[key]}`} onClick={() => apply({ ...advancedFilters, [key]: emptyProductFilters[key], ...(key === 'minimum' ? { maximum: '' } : {}) })}>{filterLabels[key]} <span aria-hidden="true">×</span></Button>)}
        <Button hierarchy="primary" appearance="ghost" onClick={() => apply(emptyProductFilters)}>Clear all</Button>
        <small role="status">{filtered.length} of {periodProducts.length} products</small>
      </div></td></tr>}
      {visible.map(p => { const status = stockStatus(p); return <tr key={p.stockId}><td><ProductIdentity name={p.name} category={p.category} image={p.image} /></td><td data-label="SKU &amp; Bin"><strong>{p.sku}</strong><span className="table-secondary">{p.bin}</span></td><td data-label="Stock"><strong>{p.stock}</strong><span className="table-muted"> / Min {p.minimum}</span></td><td data-label="Reserved">{p.reserved || '–'}</td><td data-label="Incoming">{p.incoming ? `+${p.incoming}` : '–'}</td><td data-label="Stock status"><Badge tone={status === 'Out' ? 'error' : status === 'Low' ? 'warning' : 'success'}>{status === 'Out' ? 'Out Of Stock' : status === 'Low' ? 'Low Stock' : 'In Stock'}</Badge></td><td data-label="Product status" className={p.isActive ? '' : 'table-muted'}>{p.isActive ? 'Active' : 'Inactive'}</td><td>{onProductAction
        ? <ProductActions name={p.name} isActive={p.isActive} onAction={action => { const product = productsById.get(p.stockId); if (product) onProductAction(action, { ...product, isActive: p.isActive }) }} />
        : <Button isIconOnly className="more-button" aria-label={`Manage stock for ${p.name}`} aria-haspopup="dialog" onClick={() => onAddStock(p)}><span aria-hidden="true">···</span></Button>}</td></tr> })}
      </tbody></table>
      {visible.length === 0 ? <EmptyState illustration={hasProducts ? 'search' : 'products'}
        title={hasProducts ? 'No matching products' : 'No products yet'}
        description={hasProducts ? 'Try a different search or change your filters.' : `Add your first product to start tracking stock in ${warehouse}.`}
        actions={!hasProducts && onAddProduct && <Button hierarchy="primary" onClick={onAddProduct}>Add product</Button>} />
        : <footer className="table-footer">
          <span>Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} products</span>
          <Pagination label="Product pages" page={currentPage} pageCount={pageCount} pages={pages} onPageChange={setPage} />
        </footer>}
    </div>
  </SectionCard>
}
