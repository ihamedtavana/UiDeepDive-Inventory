import { periodRange, type DateRange, type Period } from './dashboardPeriod'
import { currentDeliveries, deliveryDate, WAREHOUSES, type StockDelivery } from './stockInventory'
import { catalogProduct, warehouseProduct } from './inventoryCatalog'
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

export const movementDateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
const shortMovementDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export function movementRows(deliveries: StockDelivery[], warehouse: string, period: Period, { shelf, bin }: { shelf?: string; bin?: string } = {}) {
  const { start, end } = periodRange(period)
  const hasLocation = (id: string) => (!shelf || id.startsWith(`${shelf}-`)) && (!bin || bin === id)
  const recent = currentDeliveries(deliveries, warehouse, period).filter(delivery =>
    delivery.allocations.some(allocation => hasLocation(allocation.bin)) || (delivery.movement?.source && hasLocation(delivery.movement.source.bin)))
    .sort((a, b) => b.savedAt - a.savedAt).map(delivery => {
      const product = warehouseProduct(warehouse, delivery.sku)!
      const type = delivery.movement?.type === 'transfer' ? 'Transfer' : delivery.movement?.type === 'outbound' ? 'Outbound' : 'Inbound'
      const source = delivery.movement?.source?.bin
      const units = type === 'Inbound' ? delivery.allocations.filter(allocation => hasLocation(allocation.bin)).reduce((sum, allocation) => sum + allocation.quantity, 0) : delivery.movement?.source?.quantity ?? 0
      return { id: delivery.id, name: product.name, sku: product.sku, image: product.image,
        date: deliveryDate(delivery), type,
        quantity: `${type === 'Inbound' ? '+' : type === 'Outbound' ? '-' : ''}${units}`,
        partner: delivery.details.reference || delivery.details.supplier || [source, ...delivery.allocations.map(allocation => allocation.bin)].filter(Boolean).join(type === 'Transfer' ? ' → ' : ', '),
      }
    })
  const seeds = shelf === 'A1' ? firstShelfRows : dashboardRows
  const history = seeds.filter(row => {
    if (shelf && warehouse !== WAREHOUSES[0] && warehouse !== 'Frankfurt Hub') return false
    const original = catalogProduct(row.sku)
    return original && hasLocation(original.defaultBin) && row.date >= start && row.date <= end && warehouseProduct(warehouse, row.sku)
  }).map(row => {
    const product = warehouseProduct(warehouse, row.sku)!
    return { ...row, name: row.name === catalogProduct(row.sku)?.name ? product.name : row.name, sku: product.sku, id: `${row.sku}-${row.date}-${row.quantity}` }
  })
  const rows = [...recent, ...history]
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
