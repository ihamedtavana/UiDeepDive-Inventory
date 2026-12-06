import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { advanceOrder, readOrderProgress } from './demoOrders'
import { warehouseProduct, saveWarehouseProduct } from './inventoryCatalog'
import { inventoryBins, readStockDeliveries, saveMovement, saveStockDelivery, stockCount, undoStockDelivery, type StockDelivery } from './stockInventory'

const warehouse = 'New York Central'
const sku = 'GPU-0106'
const from = 'A1-L2-S2'
const to = 'A1-L2-S3'
const details = { supplier: '', reference: '', receivedOn: '', batch: '', note: '' }

beforeEach(() => {
  const entries = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value) } })
})
afterEach(() => vi.unstubAllGlobals())

it('transfers atomically, restores the result from storage and refuses an overdraw', () => {
  const movement: StockDelivery = { id: 'transfer', sku, warehouse, shelf: 'A1', savedAt: Date.now(), details,
    allocations: [{ bin: to, quantity: 2 }], movement: { type: 'transfer', source: { bin: from, quantity: 2 } } }
  expect(saveMovement(movement)?.length).toBe(1)
  expect(saveMovement(movement)?.length).toBe(1)
  expect(saveMovement({ ...movement, id: 'stale' })).toBeNull()
  const balances = inventoryBins(readStockDeliveries(), warehouse)
  expect(balances.find(bin => bin.id === from)?.used).toBe(0)
  expect(balances.find(bin => bin.id === to)?.balances.get(sku)).toBe(2)
  expect(stockCount(readStockDeliveries(), sku, warehouse)).toBe(2)
})

it('does not undo a receipt already used by an outbound movement', () => {
  const receipt: StockDelivery = { id: 'receipt', sku: 'GPU-0107', warehouse, shelf: 'A1', savedAt: Date.now(), details, allocations: [{ bin: to, quantity: 4 }] }
  saveStockDelivery(receipt)
  saveMovement({ ...receipt, id: 'dispatch', allocations: [], movement: { type: 'outbound', source: { bin: to, quantity: 4 } } })
  expect(undoStockDelivery('receipt')).toBeNull()
  expect(readStockDeliveries()).toHaveLength(2)
  expect(stockCount(readStockDeliveries(), receipt.sku, warehouse)).toBe(0)
})

it('preserves stock when the SKU and default bin change, then writes it off in the selected warehouse', () => {
  const item = warehouseProduct(warehouse, sku)!
  const revised = { ...item, sku: 'GPU-DEMO', name: 'Demo graphics card', defaultBin: to }
  expect(saveWarehouseProduct(warehouse, revised)).toBe(true)
  expect(stockCount([], 'GPU-DEMO', warehouse)).toBe(2)
  expect(inventoryBins([], warehouse).find(bin => bin.id === from)?.used).toBe(2)
  expect(saveWarehouseProduct(warehouse, { ...revised, isDeleted: true })).toBe(true)
  expect(inventoryBins([], warehouse).find(bin => bin.id === from)?.used).toBe(0)
  expect(stockCount([], sku, 'Frankfurt Hub')).toBe(2)
})

it('saves a valid order progression per warehouse and rejects skipped stages', () => {
  expect(advanceOrder(warehouse, '10477', 'Packed')).toEqual({})
  expect(advanceOrder(warehouse, '10477', 'Picked').Picked).toBeTruthy()
  expect(advanceOrder(warehouse, '10482', 'Shipped').Shipped).toBeTruthy()
  expect(readOrderProgress(warehouse, '10482').Shipped).toBeTruthy()
  expect(readOrderProgress('Frankfurt Hub', '10482')).toEqual({})
})
