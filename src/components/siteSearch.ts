import { SHELF_CATALOG, warehouseProducts } from './inventoryCatalog'
import { warehouseCatalog, dashboardPath, switchPath } from './warehouseCatalog'
import { shipmentCatalog } from './shipmentCatalog'

export type SiteSearchResult = {
  value: string
  label: string
  description: string
  path: string
  section?: 'products' | 'movements' | 'shelves'
  productSku?: string
  shipmentId?: string
}
const words = (value: string) => value.toLowerCase().match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu)?.map(word => word.length > 3 ? word.replace(/s$/, '') : word) ?? []

export function searchSite(query: string, currentWarehouse: string): SiteSearchResult[] {
  const terms = words(query)
  if (!terms.length) return []
  const current = warehouseCatalog.find(warehouse => warehouse.name === currentWarehouse) ?? warehouseCatalog[0]
  const entries: (SiteSearchResult & { keywords: string; priority: number })[] = [
    { value: 'overview', label: 'Overview', description: `Page · ${current.name}`, path: dashboardPath(current.id), keywords: 'dashboard inventory stock health warehouse storage capacity', priority: 40 },
    { value: 'warehouse', label: 'Switch Warehouse', description: 'Page · All warehouses', path: switchPath(current.id), keywords: 'warehouse locations map', priority: 40 },
    { value: 'products', label: 'Products', description: `Page · ${current.name}`, path: dashboardPath(current.id), section: 'products', keywords: 'product catalog inventory sku', priority: 40 },
    { value: 'shelves', label: 'Warehouse Overview', description: `Page · ${current.name}`, path: dashboardPath(current.id), section: 'shelves', keywords: 'shelf shelves bins stock restock', priority: 40 },
    { value: 'movements', label: 'Stock movements', description: `Page · ${current.name}`, path: dashboardPath(current.id), section: 'movements', keywords: 'inventory activity inbound outbound reports analytics', priority: 40 },
    { value: 'shipments', label: 'Shipments on road', description: 'Page · Shipment routes', path: `/warehouses/${current.id}/shipments`, keywords: 'delivery transport tracking', priority: 40 },
    { value: 'login', label: 'Sign in', description: 'Page · Account', path: '/login', keywords: 'login account', priority: 40 },
    { value: 'register', label: 'Create account', description: 'Page · Account', path: '/register', keywords: 'register signup', priority: 40 },
    { value: 'recovery', label: 'Reset password', description: 'Page · Account recovery', path: '/forgot-password', keywords: 'forgot password recovery', priority: 40 },
    ...warehouseCatalog.flatMap(warehouse => [
      { value: `warehouse-${warehouse.id}`, label: warehouse.name, description: `Warehouse · ${warehouse.location}`, path: dashboardPath(warehouse.id), keywords: warehouse.location, priority: 30 },
      ...SHELF_CATALOG.map(shelf => ({ value: `shelf-${warehouse.id}-${shelf.code}`, label: `${shelf.category} · Shelf ${shelf.code}`, description: `Shelf · ${warehouse.name}`, path: `/warehouses/${warehouse.id}/shelves/${shelf.code}`, keywords: `${warehouse.location} ${shelf.description} bin shelf`, priority: warehouse.id === current.id ? 35 : 15 })),
      ...warehouseProducts(warehouse.name).map(product => ({ value: `product-${warehouse.id}-${product.stockId}`, label: product.name, description: `Product · ${product.sku} · ${warehouse.name}`, path: `/warehouses/${warehouse.id}/shelves/${product.shelf}`, section: 'products' as const, productSku: product.sku, keywords: `${product.category} ${product.defaultBin} ${warehouse.location} product sku bin ${product.barcode ?? ''}`, priority: warehouse.id === current.id ? 25 : 5 })),
    ]),
    ...shipmentCatalog.map(shipment => ({ value: shipment.id, label: shipment.id, description: `Shipment · ${shipment.destination} · ${shipment.status}`, path: `/warehouses/${current.id}/shipments`, shipmentId: shipment.id, keywords: `${shipment.vehicle} ${shipment.driver} ${shipment.corridor} shipment`, priority: 25 })),
  ]
  return entries.filter(entry => {
    const searchable = words(`${entry.label} ${entry.description} ${entry.keywords}`)
    return terms.every(term => searchable.some(word => word.includes(term)))
  }).sort((a, b) => b.priority - a.priority).slice(0, 10)
}
