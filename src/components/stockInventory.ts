import gpu from '../assets/raw4_0.webp'
import motherboard from '../assets/raw0_0.webp'
import ram1 from '../assets/raw1_0.webp'
import ram2 from '../assets/raw2_0.webp'
import cpu from '../assets/raw3_0.webp'
import { warehouseCatalog as warehouses } from './warehouseCatalog'
import { INVENTORY_CATALOG, warehouseProduct, warehouseProducts, type InventoryProduct } from './inventoryCatalog'
import type { Period } from './dashboardPeriod'
import { localDateValue } from './dateValues'

export const WAREHOUSES = warehouses.map(warehouse => warehouse.name)
export const BIN_CAPACITY = 24
export const UNDO_WINDOW = 10 * 60 * 1000
const STORAGE_KEY = 'ui-deep-core.stock-deliveries.v1'

export type StockProduct = {
  stockId?: string
  name: string
  category: string
  sku: string
  defaultBin: string
  image: string
  minimum: number
}

export const RESTOCK_PRODUCTS: StockProduct[] = [
  { name: 'GeForce RTX 4070 Super', category: 'Graphics Cards', sku: 'GPU-0107', defaultBin: 'A1-L2-S3', image: gpu, minimum: 3 },
  { name: 'PRO Z790-A', category: 'Motherboards', sku: 'MBD-0104', defaultBin: 'A3-L3-S4', image: motherboard, minimum: 3 },
  { name: 'Kingston Fury Beast RGB DDR5', category: 'RAM', sku: 'RAM-0105', defaultBin: 'B1-L2-S1', image: ram1, minimum: 3 },
  { name: 'Corsair Vengeance RGB DDR5', category: 'RAM', sku: 'RAM-0110', defaultBin: 'B1-L1-S2', image: ram2, minimum: 3 },
  { name: 'Ryzen 7 7800X3D', category: 'Processors', sku: 'CPU-0108', defaultBin: 'A2-L2-S4', image: cpu, minimum: 3 },
]

export const STOCK_SHELVES = [
  { code: 'A1', category: 'Graphics Cards' },
  { code: 'A2', category: 'Processors' },
  { code: 'A3', category: 'Motherboards' },
  { code: 'B1', category: 'RAM' },
  { code: 'B2', category: 'Storage' },
  { code: 'B3', category: 'Power Supplies' },
  { code: 'C1', category: 'PC Cases' },
  { code: 'C2', category: 'Cooling Systems' },
]

export type StockDetails = {
  supplier: string
  reference: string
  receivedOn: string
  batch: string
  note: string
}
export type Allocation = { bin: string; quantity: number }
export type MovementType = 'inbound' | 'outbound' | 'transfer'
export type StockDelivery = {
  id: string
  sku: string
  warehouse: string
  shelf: string
  allocations: Allocation[]
  details: StockDetails
  savedAt: number
  isReceipt?: boolean
  movement?: { type: MovementType; source?: Allocation }
}
export type StockBin = { id: string; label: string; used: number; room: number }
export type StockMode = 'quick' | 'detailed'

export function shelfLabel(code: string) {
  const shelf = STOCK_SHELVES.find(item => item.code === code)
  return shelf ? shelf.code + ' · ' + shelf.category : code
}

export function stockCount(deliveries: StockDelivery[], sku: string, warehouse: string) {
  const product = resolveProduct(warehouse, sku)
  return product ? stockSnapshot(deliveries, warehouse).counts.get(product.stockId) ?? 0 : 0
}

export function incomingStock(product: InventoryProduct, allocations: Allocation[]) {
  if (product.initial >= product.minimum) return 0
  const added = allocations.reduce((sum, allocation) => sum + allocation.quantity, 0)
  return Math.max(0, BIN_CAPACITY - added)
}

function resolveProduct(warehouse: string, sku: string) {
  return warehouseProduct(warehouse, sku) ?? warehouseProducts(warehouse).find(product => product.sku === sku)
}

export function stockTone(quantity: number, minimum: number) {
  if (quantity === 0) return { tone: 'error', label: 'Out Of Stock' } as const
  if (quantity < minimum) return { tone: 'warning', label: 'Low Stock' } as const
  return { tone: 'success', label: 'In Stock' } as const
}

const seedBins = new Map(INVENTORY_CATALOG.map(product => [product.defaultBin, product]))
type InventoryBin = StockBin & { product: InventoryProduct; contents: { sku: string; quantity: number }[]; balances: ReadonlyMap<string, number>; isConsistent: boolean }
type StockSnapshot = { products: ReturnType<typeof warehouseProducts>; counts: Map<string, number>; bins: InventoryBin[] }
const snapshots = new WeakMap<StockDelivery[], Map<string, StockSnapshot>>()

function stockSnapshot(deliveries: StockDelivery[], warehouse: string): StockSnapshot {
  const products = warehouseProducts(warehouse)
  const cached = snapshots.get(deliveries)
  const cachedSnapshot = cached?.get(warehouse)
  if (cachedSnapshot?.products === products) return cachedSnapshot

  const productById = new Map(products.map(product => [product.stockId, product]))
  const receipts = deliveries.filter(delivery => delivery.warehouse === warehouse && productById.has(delivery.sku))
  const counts = new Map<string, number>()
  const bins = Array.from(seedBins, ([id, seed]): InventoryBin => {
    const legacy = receipts.filter(item => !item.isReceipt && !item.movement)
      .flatMap(item => item.allocations).filter(allocation => allocation.bin === id).reduce((sum, allocation) => sum + allocation.quantity, 0)
    // Saved receipts from before the seed data was introduced keep precedence over the demo baseline.
    const initial = productById.has(seed.sku) && (warehouse === WAREHOUSES[0] || warehouse === 'Frankfurt Hub')
      ? Math.min(seed.initial, Math.max(0, BIN_CAPACITY - legacy)) : 0
    const balances = new Map<string, number>(initial ? [[seed.sku, initial]] : [])
    const add = (sku: string, quantity: number) => balances.set(sku, (balances.get(sku) ?? 0) + quantity)

    for (const product of products) if (product.openingBin === id && product.openingStock) add(product.stockId, product.openingStock)
    for (const receipt of receipts) {
      if (receipt.movement?.source?.bin === id) add(receipt.sku, -receipt.movement.source.quantity)
      for (const allocation of receipt.allocations) if (allocation.bin === id) add(receipt.sku, allocation.quantity)
    }

    const contents = [...balances].filter(([, quantity]) => quantity > 0).map(([stockId, quantity]) => {
      counts.set(stockId, (counts.get(stockId) ?? 0) + quantity)
      return { sku: productById.get(stockId)?.sku ?? stockId, quantity }
    })
    const used = contents.reduce((sum, item) => sum + item.quantity, 0)
    const primaryId = [...balances].find(([, quantity]) => quantity > 0)?.[0]
    const product = productById.get(primaryId ?? seed.sku) ?? { ...seed, stockId: seed.sku, name: 'Empty bin', minimum: 0, initial: 0 }
    return { id, label: id.split('-').at(-1)!, used, room: Math.max(0, BIN_CAPACITY - used), product, contents, balances,
      isConsistent: used <= BIN_CAPACITY && [...balances.values()].every(quantity => quantity >= 0) }
  })
  const snapshot = { products, counts, bins }
  const next = cached ?? new Map()
  next.set(warehouse, snapshot)
  snapshots.set(deliveries, next)
  return snapshot
}

export function inventoryBins(deliveries: StockDelivery[], warehouse: string, shelf?: string) {
  return stockSnapshot(deliveries, warehouse).bins.filter(bin => !shelf || bin.id.startsWith(`${shelf}-`))
}

export function shelfBins(deliveries: StockDelivery[], warehouse: string, shelf: string): StockBin[] {
  return inventoryBins(deliveries, warehouse, shelf)
}

export function productSummary(deliveries: StockDelivery[], warehouse: string) {
  const { products, counts } = stockSnapshot(deliveries, warehouse)
  const quantities = products.map(product => ({ quantity: counts.get(product.stockId) ?? 0, minimum: product.minimum }))
  const out = quantities.filter(product => product.quantity === 0).length
  const low = quantities.filter(product => product.quantity > 0 && product.quantity < product.minimum).length
  return { out, low, inStock: quantities.length - out - low }
}

export function inventorySummary(deliveries: StockDelivery[], warehouse: string, shelf?: string) {
  const bins = inventoryBins(deliveries, warehouse, shelf)
  const used = bins.reduce((total, bin) => total + bin.used, 0)
  const capacity = bins.length * BIN_CAPACITY
  const out = bins.filter(bin => bin.used === 0).length
  const low = bins.filter(bin => bin.used > 0 && bin.used < bin.product.minimum).length
  const full = bins.filter(bin => bin.used === BIN_CAPACITY).length
  return { bins, used, capacity, out, low, full, inStock: bins.length - out - low - full, percentage: capacity ? Math.round(used / capacity * 100) : 0 }
}

export function deliveryDate(delivery: StockDelivery) {
  return delivery.details.receivedOn || localDateValue(new Date(delivery.savedAt))
}

export function currentDeliveries(deliveries: StockDelivery[], warehouse: string, period: Period) {
  const available = deliveries.filter(delivery => delivery.warehouse === warehouse && warehouseProduct(warehouse, delivery.sku))
  if (typeof period !== 'string') return available.filter(delivery => {
    const day = deliveryDate(delivery)
    return day >= period.start && day <= period.end
  })
  const days = { Today: 1, '7 days': 7, '30 days': 30, '90 days': 90 }[period]
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - days + 1)
  return available.filter(delivery => delivery.savedAt >= start.getTime() && delivery.savedAt <= Date.now())
}

export function allocateStock(quantity: number, bins: StockBin[], selection: string[]) {
  let remaining = quantity
  const allocations: Allocation[] = []
  for (const id of selection) {
    const bin = bins.find(item => item.id === id)
    const amount = Math.min(bin?.room ?? 0, remaining)
    if (amount > 0) allocations.push({ bin: id, quantity: amount })
    remaining -= amount
  }
  return { allocations, remaining }
}

function loadStockDeliveries(): StockDelivery[] {
  const value: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
  if (!Array.isArray(value)) throw new Error('Invalid stock delivery history')
  return value
}

export function readStockDeliveries(): StockDelivery[] {
  try {
    return loadStockDeliveries()
  } catch {
    return []
  }
}

export function saveStockDelivery(delivery: StockDelivery) {
  const current = loadStockDeliveries()
  if (current.some(item => item.id === delivery.id)) return current
  const bins = shelfBins(current, delivery.warehouse, delivery.shelf)
  if (!delivery.allocations.length || delivery.allocations.some(item => !Number.isSafeInteger(item.quantity) || item.quantity <= 0)) return null
  const totals = new Map<string, number>()
  for (const allocation of delivery.allocations) totals.set(allocation.bin, (totals.get(allocation.bin) ?? 0) + allocation.quantity)
  if ([...totals].some(([id, quantity]) => quantity > (bins.find(bin => bin.id === id)?.room ?? 0))) return null
  const product = resolveProduct(delivery.warehouse, delivery.sku)
  if (!product) return null
  const next = [...current, { ...delivery, sku: product.stockId, isReceipt: true }]
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}

export function saveMovement(delivery: StockDelivery) {
  const current = loadStockDeliveries()
  if (current.some(item => item.id === delivery.id)) return current
  const movement = delivery.movement
  const product = warehouseProduct(delivery.warehouse, delivery.sku)
  if (!movement || !product) return null
  const bins = inventoryBins(current, delivery.warehouse)
  const source = movement.source
  const destination = delivery.allocations[0]
  if (movement.type === 'outbound' ? delivery.allocations.length !== 0 : delivery.allocations.length !== 1) return null
  if (movement.type === 'inbound' ? source !== undefined : !source) return null
  const hasQuantity = (item: Allocation) => Number.isSafeInteger(item.quantity) && item.quantity > 0
  if (source && (!hasQuantity(source) || source.quantity > (bins.find(bin => bin.id === source.bin)?.balances.get(product.stockId) ?? 0))) return null
  if (destination && (!hasQuantity(destination) || destination.quantity > (bins.find(bin => bin.id === destination.bin)?.room ?? 0))) return null
  if (source && destination && (source.bin === destination.bin || source.quantity !== destination.quantity)) return null
  const next = [...current, { ...delivery, sku: product.stockId }]
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}

export function undoStockDelivery(id: string) {
  const current = loadStockDeliveries()
  const delivery = current.find(item => item.id === id)
  if (!delivery || Date.now() - delivery.savedAt >= UNDO_WINDOW) return null
  const next = current.filter(item => item.id !== id)
  if (inventoryBins(next, delivery.warehouse).some(bin => !bin.isConsistent)) return null
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}

export const units = (quantity: number) => quantity + (quantity === 1 ? ' unit' : ' units')
