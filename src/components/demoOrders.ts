import { catalogProduct } from './inventoryCatalog'

export const orderSteps = ['Created', 'Picked', 'Packed', 'Shipped'] as const
export type OrderStep = typeof orderSteps[number]
const orderStorage = 'ui-deep-core.orders.v1'

const orders = {
  '10482': { customer: 'PCGaming Digital', address: '88 Market St, Newark, NJ 07102', createdAt: '28 Oct 2026, 15:20', initialStep: 'Packed', shipmentId: 'SHP-2043', items: [
    ['PSU-0101', 20], ['PSU-0105', 16], ['CPU-0103', 10],
  ] },
  '10477': { customer: 'Core Components', address: '125 River St, Hoboken, NJ 07030', createdAt: '26 Oct 2026, 08:30', initialStep: 'Created', shipmentId: 'SHP-2042', items: [['GPU-0106', 9]] },
} as const

export function orderId(reference: string) {
  const id = /^Order #(\d+)$/.exec(reference)?.[1]
  return id && Object.hasOwn(orders, id) ? id as keyof typeof orders : undefined
}

export function demoOrder(id: keyof typeof orders) {
  const order = orders[id]
  return { ...order, items: order.items.map(([sku, quantity]) => ({ product: catalogProduct(sku)!, quantity })) }
}

function orderProgress() {
  return JSON.parse(window.localStorage.getItem(orderStorage) ?? '{}') as Record<string, Partial<Record<OrderStep, string>>>
}

export function readOrderProgress(warehouse: string, id: keyof typeof orders) {
  try { return orderProgress()[`${warehouse}:${id}`] ?? {} } catch { return {} }
}

export function currentOrderStep(id: keyof typeof orders, progress: Partial<Record<OrderStep, string>>) {
  return [...orderSteps].reverse().find(step => progress[step]) ?? orders[id].initialStep
}

export function advanceOrder(warehouse: string, id: keyof typeof orders, next: OrderStep) {
  const all = orderProgress()
  const key = `${warehouse}:${id}`
  const progress = all[key] ?? {}
  const current = currentOrderStep(id, progress)
  if (orderSteps.indexOf(next) === orderSteps.indexOf(current) + 1) {
    all[key] = { ...progress, [next]: new Date().toISOString() }
    window.localStorage.setItem(orderStorage, JSON.stringify(all))
  }
  return all[key] ?? {}
}
