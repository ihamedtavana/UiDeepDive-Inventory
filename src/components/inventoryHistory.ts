import { periodRange, type DateRange, type Period } from './dashboardPeriod'
import { currentDeliveries, deliveryDate, WAREHOUSES, type Allocation, type MovementType, type StockDelivery } from './stockInventory'
import { catalogProduct, warehouseProduct, type InventoryProduct } from './inventoryCatalog'
import m1 from '../assets/raw4_0.webp'
import m2 from '../assets/raw4_1.webp'
import m3 from '../assets/raw4_4.webp'
import m4 from '../assets/raw4_5.webp'
import m5 from '../assets/raw4_8.webp'

const dashboardRows = [
  { name: 'GeForce RTX 4070 Super', sku: 'GPU-0107', date: '2026-10-31', partner: 'Atlas Components', type: 'Inbound', quantity: '+40', image: m1 },
  { name: 'Intel Core i7 14700K', sku: 'CPU-0103', date: '2026-10-31', partner: 'Core Components', type: 'Inbound', quantity: '+12', image: m2 },
  { name: '990 Pro 1TB', sku: 'STO-0102', date: '2026-10-31', partner: 'PcGaming Digital', type: 'Outbound', quantity: '-120', image: m3 },
  { name: 'RM850e', sku: 'PSU-0101', date: '2026-10-30', partner: 'Order #10482', type: 'Outbound', quantity: '-20', image: m4 },
  { name: 'Lancool 216', sku: 'CAS-0102', date: '2026-10-29', partner: 'From WH-02', type: 'Inbound', quantity: '+20', image: m5 },
]
const firstShelfRows = [
  { sku: 'GPU-0105', date: '2026-10-29', partner: 'Atlas Components', type: 'Inbound', quantity: '+12' },
  { sku: 'GPU-0111', date: '2026-10-28', partner: 'SHP-2041', type: 'Inbound', quantity: '+8' },
  { sku: 'GPU-0107', date: '2026-10-27', partner: 'Order #10482', type: 'Outbound', quantity: '-6' },
  { sku: 'GPU-0106', date: '2026-10-26', partner: 'Order #10477', type: 'Outbound', quantity: '-9' },
  { sku: 'GPU-0112', date: '2026-10-25', partner: 'From WH-02', type: 'Inbound', quantity: '+24' },
].map(row => ({ ...row, name: catalogProduct(row.sku)!.name, image: m1 }))

const transferHistory = [
  { reference: 'TRF-1001', sku: 'CPU-0106', date: '2026-10-28', quantity: 4, source: 'A2-L2-S2', destination: 'A2-L2-S3' },
  { reference: 'TRF-1002', sku: 'RAM-0105', date: '2026-10-26', quantity: 6, source: 'B1-L2-S1', destination: 'B1-L2-S2' },
  { reference: 'TRF-1003', sku: 'GPU-0106', date: '2026-10-24', quantity: 3, source: 'A1-L2-S2', destination: 'A1-L2-S3' },
  { reference: 'TRF-1004', sku: 'GPU-0105', date: '2026-10-28', quantity: 4, source: 'A1-L2-S1', destination: 'A1-L2-S4' },
  { reference: 'TRF-1005', sku: 'GPU-0111', date: '2026-10-27', quantity: 2, source: 'A1-L1-S3', destination: 'A1-L1-S2' },
  { reference: 'TRF-1006', sku: 'GPU-0108', date: '2026-10-26', quantity: 3, source: 'A1-L2-S4', destination: 'A1-L1-S4' },
  { reference: 'TRF-1007', sku: 'GPU-0109', date: '2026-10-25', quantity: 5, source: 'A1-L1-S1', destination: 'A1-L1-S2' },
]

const warehouseMovementExamples = [
  { reference: 'PO-2026-1016', type: 'inbound', sku: 'GPU-0102', date: '2026-10-28', quantity: 8, bin: 'A1-L3-S2' },
  { reference: 'PO-2026-1015', type: 'inbound', sku: 'GPU-0103', date: '2026-10-26', quantity: 6, bin: 'A1-L3-S3' },
  { reference: 'DSP-2026-1018', type: 'outbound', sku: 'GPU-0104', date: '2026-10-28', quantity: 3, bin: 'A1-L3-S4' },
  { reference: 'DSP-2026-1017', type: 'outbound', sku: 'GPU-0109', date: '2026-10-25', quantity: 4, bin: 'A1-L1-S1' },
  { reference: 'DSP-2026-1016', type: 'outbound', sku: 'GPU-0110', date: '2026-10-24', quantity: 5, bin: 'A1-L1-S2' },
] as const

export const movementDateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
const shortMovementDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export const movementTypeLabels = { inbound: 'Inbound', outbound: 'Outbound', transfer: 'Transfer between bins' } as const

type MovementReceiptProduct = Pick<InventoryProduct, 'name' | 'sku' | 'category' | 'image'>

export type MovementReceiptData = MovementReceiptProduct & {
  id?: string
  type: MovementType
  quantity: number
  date: string
  recordedAt?: number
  source?: string
  destinations: Allocation[]
  reference?: string
  supplier?: string
  batch?: string
  note?: string
}

export function createMovementReceipt(delivery: StockDelivery, product: MovementReceiptProduct, destinations = delivery.allocations): MovementReceiptData & { id: string; recordedAt: number } {
  const type = delivery.movement?.type ?? 'inbound'
  const source = delivery.movement?.source
  return {
    id: delivery.id,
    name: product.name,
    sku: product.sku,
    category: product.category,
    image: product.image,
    type,
    quantity: source?.quantity ?? destinations.reduce((total, allocation) => total + allocation.quantity, 0),
    date: deliveryDate(delivery),
    recordedAt: delivery.savedAt,
    source: source?.bin,
    destinations,
    reference: delivery.details.reference,
    supplier: delivery.details.supplier,
    batch: delivery.details.batch,
    note: delivery.details.note,
  }
}

export function movementRows(deliveries: StockDelivery[], warehouse: string, period: Period, { shelf, bin }: { shelf?: string; bin?: string } = {}) {
  const { start, end } = periodRange(period)
  const hasLocation = (id: string) => (!shelf || id.startsWith(`${shelf}-`)) && (!bin || bin === id)
  const recent = currentDeliveries(deliveries, warehouse, period).filter(delivery =>
    delivery.allocations.some(allocation => hasLocation(allocation.bin)) || (delivery.movement?.source && hasLocation(delivery.movement.source.bin)))
    .sort((a, b) => b.savedAt - a.savedAt).map(delivery => {
      const product = warehouseProduct(warehouse, delivery.sku)!
      const { allocations, movement } = delivery
      const destinations = !movement || movement.type === 'inbound' ? allocations.filter(allocation => hasLocation(allocation.bin)) : allocations
      const receipt = createMovementReceipt(delivery, product, destinations)
      const type = receipt.type === 'transfer' ? 'Transfer' : movementTypeLabels[receipt.type]
      return { id: delivery.id, name: product.name, sku: product.sku, image: product.image,
        date: receipt.date, type, receipt,
        quantity: `${type === 'Inbound' ? '+' : type === 'Outbound' ? '-' : ''}${receipt.quantity}`,
        partner: receipt.reference || receipt.supplier || [receipt.source, ...allocations.map(allocation => allocation.bin)].filter(Boolean).join(type === 'Transfer' ? ' → ' : ', '),
      }
    })
  const seeds = shelf === 'A1' ? firstShelfRows : dashboardRows
  const history = seeds.filter(row => {
    if (shelf && warehouse !== WAREHOUSES[0] && warehouse !== 'Frankfurt Hub') return false
    const original = catalogProduct(row.sku)
    return original && hasLocation(original.defaultBin) && row.date >= start && row.date <= end && warehouseProduct(warehouse, row.sku)
  }).map(row => {
    const product = warehouseProduct(warehouse, row.sku)!
    const name = row.name === catalogProduct(row.sku)?.name ? product.name : row.name
    const receipt: MovementReceiptData = {
      name, sku: product.sku, category: product.category, image: product.image, type: row.type === 'Inbound' ? 'inbound' : 'outbound',
      quantity: Math.abs(Number(row.quantity)), date: row.date, reference: row.partner, destinations: [],
    }
    return { ...row, name, sku: product.sku, id: `${row.sku}-${row.date}-${row.quantity}`, receipt }
  })
  const transfers = transferHistory.flatMap(transfer => {
    const { sku, date, quantity, reference, source, destination } = transfer
    if (warehouse !== WAREHOUSES[0] || date < start || date > end || (!hasLocation(source) && !hasLocation(destination))) return []
    const product = warehouseProduct(warehouse, sku)
    if (!product) return []

    const receipt: MovementReceiptData = {
      name: product.name, sku: product.sku, category: product.category, image: product.image, type: 'transfer', quantity, date, reference, source,
      destinations: [{ bin: destination, quantity }],
    }
    return [{ id: reference, name: product.name, sku: product.sku, image: product.image, date,
      type: 'Transfer' as const, quantity: String(quantity), partner: reference, receipt }]
  })
  const examples = warehouseMovementExamples.flatMap(example => {
    const { sku, date, quantity, reference, bin: location, type } = example
    if (warehouse !== WAREHOUSES[0] || date < start || date > end || !hasLocation(location)) return []
    const product = warehouseProduct(warehouse, sku)
    if (!product) return []

    const isInbound = type === 'inbound'
    const receipt: MovementReceiptData = {
      name: product.name, sku: product.sku, category: product.category, image: product.image, type, quantity, date, reference,
      source: isInbound ? undefined : location, destinations: isInbound ? [{ bin: location, quantity }] : [],
    }
    return [{ id: reference, name: product.name, sku: product.sku, image: product.image, date,
      type: movementTypeLabels[type], quantity: `${isInbound ? '+' : '-'}${quantity}`, partner: reference, receipt }]
  })
  const demoHistory = [...history, ...transfers, ...examples].sort((a, b) => b.date.localeCompare(a.date))
  const rows = [...recent, ...demoHistory]
  return typeof period === 'string' ? rows : rows.sort((a, b) => b.date.localeCompare(a.date))
}

type MovementRow = ReturnType<typeof movementRows>[number]

function addMovement(totals: { incoming: number; outgoing: number }, row: MovementRow) {
  if (row.type === 'Inbound') totals.incoming += Math.abs(Number(row.quantity))
  if (row.type === 'Outbound') totals.outgoing += Math.abs(Number(row.quantity))
  return totals
}

export function customMovementBars(rows: MovementRow[], range: DateRange) {
  const day = 86_400_000
  const start = Date.parse(range.start)
  const end = Date.parse(range.end)
  const daysPerBar = Math.ceil(((end - start) / day + 1) / 7)
  const span = daysPerBar * day
  const bars = Array.from({ length: Math.floor((end - start) / span) + 1 }, (_, index) => {
    const from = start + index * span
    const to = Math.min(end, from + span - day)
    return {
      label: shortMovementDate.format(from),
      detail: from === to ? movementDateFormatter.format(from) : `${movementDateFormatter.format(from)} – ${movementDateFormatter.format(to)}`,
      incoming: 0,
      outgoing: 0,
    }
  })
  for (const row of rows) {
    const bar = bars[Math.floor((Date.parse(row.date) - start) / span)]
    if (bar) addMovement(bar, row)
  }
  return bars
}

export function periodMovementTotals(deliveries: StockDelivery[], warehouse: string, period: Period) {
  if (typeof period !== 'string') return movementRows(deliveries, warehouse, period).reduce(addMovement, { incoming: 0, outgoing: 0 })
  let incoming = 0
  let outgoing = 0
  for (const delivery of currentDeliveries(deliveries, warehouse, period)) {
    if (delivery.movement?.type === 'transfer') continue
    if (delivery.movement?.source) outgoing += delivery.movement.source.quantity
    else incoming += delivery.allocations.reduce((sum, allocation) => sum + allocation.quantity, 0)
  }
  return { incoming, outgoing }
}
