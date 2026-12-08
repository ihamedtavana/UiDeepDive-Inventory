import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { ExportInventory } from './ExportInventory'
import { NewMovement } from './NewMovement'
import { TopNavigation } from './TopNavigation'
import { warehouseProduct } from './inventoryCatalog'
import * as inventoryExport from './inventoryExport'
import type { StockDelivery } from './stockInventory'

const warehouse = 'New York Central'

beforeEach(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value(this: HTMLDialogElement) { this.open = true } })
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value(this: HTMLDialogElement) { this.open = false } })
  }
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('opens the movement receipt for an outbound order reference and restores row focus', async () => {
  const entries = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => entries.set(key, value) })
  render(<App path="/warehouses/nyc/dashboard" />)

  const section = screen.getByRole('heading', { name: 'Recent stock movements' }).closest('section')!
  expect(within(section).getAllByRole('radio').map(radio => radio.textContent)).toEqual(['All', 'Inbound', 'Outbound', 'Transfer'])
  fireEvent.click(within(section).getByRole('radio', { name: 'Outbound' }))
  const rowAction = within(section).getByRole('button', { name: 'View outbound movement for RM850e · Order #10482' })
  expect(rowAction.getAttribute('aria-haspopup')).toBe('dialog')
  expect(rowAction.textContent).toBe('Order #10482')
  rowAction.focus()
  fireEvent.click(rowAction)

  const detail = within(screen.getByRole('dialog', { name: 'Movement details' }))
  expect(screen.queryByRole('dialog', { name: 'Order #10482' })).toBeNull()
  expect(detail.getByText('20 units dispatched')).toBeTruthy()
  expect(detail.getByText('Power Supplies · PSU-0101').closest('.product-identity')?.querySelector('img')?.getAttribute('src')).toBe(warehouseProduct(warehouse, 'PSU-0101')?.image)
  fireEvent.click(detail.getByRole('button', { name: 'Done' }))

  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Movement details' })).toBeNull())
  expect(document.activeElement).toBe(rowAction)
})

it('shows sample bin transfers in a fresh dashboard and opens the animated receipt', () => {
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { getItem: () => null, setItem })
  render(<App path="/warehouses/nyc/dashboard" />)
  const section = within(screen.getByRole('heading', { name: 'Recent stock movements' }).closest('section')!)

  for (const type of ['Inbound', 'Outbound', 'Transfer']) {
    fireEvent.click(section.getByRole('radio', { name: type }))
    expect(section.getAllByRole('button', { name: new RegExp(`^View ${type.toLowerCase()} movement`) })).toHaveLength(5)
  }
  fireEvent.click(section.getByRole('button', { name: /View transfer movement.*TRF-1001/ }))

  const dialog = screen.getByRole('dialog', { name: 'Movement details' })
  expect(within(dialog).getByText('4 units moved')).toBeTruthy()
  expect(within(dialog).getByText('A2-L2-S2 → A2-L2-S3', { exact: true })).toBeTruthy()
  expect(dialog.querySelector('.movement-box')?.getAttribute('data-type')).toBe('transfer')
  expect(setItem).not.toHaveBeenCalled()
})

it('shows the stored receipt data and the correct animation for each movement type', async () => {
  vi.useFakeTimers()
  const savedAt = Date.now()
  const source = { bin: 'A1-L2-S2', quantity: 4 }
  const destination = { bin: 'A1-L2-S3', quantity: 4 }
  const deliveries: StockDelivery[] = [
    { id: 'receipt-inbound', warehouse, sku: 'GPU-0106', shelf: 'A1', savedAt, allocations: [destination, { bin: 'A1-L2-S4', quantity: 2 }], details: { reference: 'PO-7', supplier: 'Parts Supplier', receivedOn: '', batch: 'Batch 8', note: 'Fragile parts' } },
    { id: 'receipt-outbound', warehouse, sku: 'GPU-0106', shelf: 'A1', savedAt, allocations: [], movement: { type: 'outbound', source }, details: { reference: 'Dispatch-2', supplier: '', receivedOn: '', batch: '', note: '' } },
    { id: 'receipt-transfer', warehouse, sku: 'GPU-0106', shelf: 'A1', savedAt, allocations: [destination], movement: { type: 'transfer', source }, details: { reference: 'TRF-3', supplier: '', receivedOn: '', batch: '', note: '' } },
  ]
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { getItem: (key: string) => key === 'ui-deep-core.stock-deliveries.v1' ? JSON.stringify(deliveries) : null, setItem })
  render(<App path="/warehouses/nyc/dashboard" />)
  const section = within(screen.getByRole('heading', { name: 'Recent stock movements' }).closest('section')!)

  for (const [type, reference, summary, details] of [
    ['inbound', 'PO-7', '6 units received', ['A1-L2-S3 (4 units), A1-L2-S4 (2 units)', 'Parts Supplier', 'Batch 8', 'Fragile parts']],
    ['outbound', 'Dispatch-2', '4 units dispatched', ['A1-L2-S2']],
    ['transfer', 'TRF-3', '4 units moved', ['A1-L2-S2 → A1-L2-S3']],
  ] as const) {
    fireEvent.click(section.getByRole('radio', { name: new RegExp(`^${type}$`, 'i') }))
    fireEvent.click(section.getByRole('button', { name: new RegExp(`^View ${type} movement.*${reference}$`) }))
    const dialog = screen.getByRole('dialog', { name: 'Movement details' })
    const receipt = within(dialog)
    expect(receipt.getByText(summary)).toBeTruthy()
    expect(receipt.getByText('Graphics Cards · GPU-0106').closest('.product-identity')?.querySelector('img')?.getAttribute('src')).toBe(warehouseProduct(warehouse, 'GPU-0106')?.image)
    expect(receipt.getByText(reference)).toBeTruthy()
    for (const detail of details) expect(receipt.getByText(detail, { exact: true })).toBeTruthy()
    expect(dialog.querySelector('.movement-box')?.getAttribute('data-type')).toBe(type)
    expect(dialog.querySelector('.movement-box')?.getAttribute('data-motion')).toBe('animated')
    expect(receipt.queryByRole('button', { name: 'Undo' })).toBeNull()
    fireEvent.click(receipt.getByRole('button', { name: 'Done' }))
    await act(async () => { await vi.advanceTimersByTimeAsync(250) })
  }
  expect(setItem).not.toHaveBeenCalled()
})

it('separates product selection from search without scrolling the movement dialog', async () => {
  const scrollIntoView = vi.fn()
  const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })
  try {
    render(<NewMovement warehouse={warehouse} deliveries={[]} onInventoryChange={() => {}} onClose={() => {}} />)
    const dialog = within(screen.getByRole('dialog', { name: 'New movement' }))
    for (const [type, bins] of [['Outbound', ['From']], ['Transfer between bins', ['From', 'To']], ['Inbound', ['To']]] as const) {
      fireEvent.click(dialog.getByRole('button', { name: type }))
      for (const direction of bins) {
        const bin = dialog.getByRole<HTMLButtonElement>('button', { name: `${direction} bin: Select bin` })
        expect(bin.disabled).toBe(true)
        fireEvent.keyDown(bin, { key: 'ArrowDown' })
        expect(dialog.queryByRole('listbox')).toBeNull()
      }
    }
    const trigger = dialog.getByRole('button', { name: 'Product: Select product' })
    fireEvent.click(trigger)

    const search = dialog.getByRole('searchbox', { name: 'Search products, SKU or barcode' })
    expect(search.closest('[popover]')?.getAttribute('popover')).toBe('manual')
    expect(dialog.getByText('Graphics Cards')).toBeTruthy()
    expect(dialog.getByText('Processors')).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(search))
    fireEvent.change(search, { target: { value: 'GPU-0103' } })
    expect(dialog.getAllByRole('option')).toHaveLength(1)
    fireEvent.keyDown(search, { key: 'Enter' })

    const selection = dialog.getByRole('button', { name: /Product:.*GPU-0103/ })
    expect(document.activeElement).toBe(selection)
    expect(dialog.getByRole<HTMLButtonElement>('button', { name: 'To bin: Select bin' }).disabled).toBe(false)
    expect(dialog.queryByRole('listbox')).toBeNull()
    expect(scrollIntoView).not.toHaveBeenCalled()
  } finally {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', descriptor)
    else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView')
  }
})

it('validates outbound stock and reference, then records and undoes the movement', async () => {
  vi.useFakeTimers()
  const entries = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => entries.set(key, value) })
  const updateInventory = vi.fn<(deliveries: StockDelivery[]) => void>()
  render(<NewMovement warehouse={warehouse} deliveries={[]} initialSku="GPU-0103" initialBin="A1-L3-S3" initialType="outbound" onInventoryChange={updateInventory} onClose={() => {}} />)

  const form = within(screen.getByRole('dialog', { name: 'New movement' }))
  const amount = form.getByRole('spinbutton', { name: 'Quantity' })
  fireEvent.change(amount, { target: { value: '30' } })
  expect(form.getByRole('alert').textContent).toContain('Fix 2 fields')
  expect(form.getByRole<HTMLButtonElement>('button', { name: 'Record movement' }).disabled).toBe(true)
  fireEvent.change(form.getByRole('textbox', { name: 'Reference' }), { target: { value: 'ORD-DEMO' } })
  fireEvent.focus(amount)
  fireEvent.change(amount, { target: { value: '2' } })
  expect(form.queryByRole('region', { name: 'After this movement' })).toBeNull()
  fireEvent.blur(amount)
  const preview = within(form.getByRole('region', { name: 'After this movement' }))
  expect(preview.getByText('2 units')).toBeTruthy()
  fireEvent.focus(amount)
  fireEvent.change(amount, { target: { value: '3' } })
  expect(preview.getByText('3 units')).toBeTruthy()
  fireEvent.change(amount, { target: { value: '2' } })

  const calendar = form.getByRole<HTMLButtonElement>('button', { name: /^Date:/ })
  expect(calendar.disabled).toBe(false)
  fireEvent.click(calendar)
  expect(form.getByRole('dialog', { name: 'Date' })).toBeTruthy()
  fireEvent.submit(form.getByRole('button', { name: 'Record movement' }).closest('form')!)
  expect(calendar.disabled).toBe(true)
  expect(calendar.getAttribute('aria-expanded')).toBe('false')
  expect(form.queryByRole('dialog', { name: 'Date' })).toBeNull()
  expect(form.getByRole<HTMLButtonElement>('button', { name: 'Recording…' }).disabled).toBe(true)
  await act(async () => { await vi.advanceTimersByTimeAsync(500) })

  const receipt = within(screen.getByRole('dialog', { name: 'Movement recorded' }))
  expect(receipt.getByRole('status').textContent).toContain('2 units dispatched')
  expect(receipt.getByText('Graphics Cards · GPU-0103').closest('.product-identity')?.querySelector('img')?.getAttribute('src')).toBe(warehouseProduct(warehouse, 'GPU-0103')?.image)
  expect(updateInventory).toHaveBeenLastCalledWith([expect.objectContaining({ movement: { type: 'outbound', source: { bin: 'A1-L3-S3', quantity: 2 } } })])
  fireEvent.click(receipt.getByRole('button', { name: 'Undo' }))
  expect(updateInventory).toHaveBeenLastCalledWith([])
})

it('keeps the selected format and sections on failure, then finishes a background retry and starts the download', async () => {
  vi.useFakeTimers()
  vi.spyOn(inventoryExport, 'createInventoryExport').mockRejectedValueOnce(new Error('Renderer unavailable'))
  const download = vi.spyOn(inventoryExport, 'downloadInventory').mockImplementation(() => {})
  const onBackgroundReady = vi.fn()
  const props = { warehouse, period: '30 days' as const, deliveries: [], onBackgroundReady, onClose: vi.fn() }
  const { rerender } = render(<ExportInventory {...props} isOpen />)

  const panel = () => within(screen.getByRole('dialog', { name: 'Export inventory' }))
  fireEvent.click(panel().getByRole('radio', { name: /PDF/ }))
  fireEvent.click(panel().getByRole('checkbox', { name: /Overview KPIs/ }))
  fireEvent.click(panel().getByRole('button', { name: 'Export PDF' }))
  await act(async () => {})
  expect(panel().getByRole('alert').textContent).toContain('Your selection is kept')
  expect(panel().getByRole<HTMLInputElement>('radio', { name: /PDF/ }).checked).toBe(true)
  expect(panel().getByRole<HTMLInputElement>('checkbox', { name: /Overview KPIs/ }).checked).toBe(false)

  fireEvent.click(panel().getByRole('radio', { name: /CSV/ }))
  fireEvent.click(panel().getByRole('button', { name: 'Try again' }))
  expect(panel().getByRole('progressbar', { name: 'Generating export' })).toBeTruthy()
  rerender(<ExportInventory {...props} isOpen={false} />)
  await act(async () => { await vi.advanceTimersByTimeAsync(2800) })
  expect(onBackgroundReady).toHaveBeenCalledOnce()

  rerender(<ExportInventory {...props} isOpen />)
  fireEvent.click(panel().getAllByRole('button', { name: 'Download' })[0])
  expect(download).toHaveBeenCalledWith(expect.objectContaining({ format: 'CSV', sections: 5 }))
  expect(panel().getByRole('status').textContent).toContain('Download started')
})

it('uses the export date range for the file and returns from Ready to setup', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-11-13T12:00:00'))
  const create = vi.spyOn(inventoryExport, 'createInventoryExport')
  render(<ExportInventory isOpen warehouse={warehouse} period="90 days" deliveries={[]} onBackgroundReady={() => {}} onClose={() => {}} />)

  const exportPanel = within(screen.getByRole('dialog', { name: 'Export inventory' }))
  fireEvent.click(exportPanel.getByRole('button', { name: /^Date range:/ }))
  const dates = within(exportPanel.getByRole('dialog', { name: 'Date range' }))
  fireEvent.click(dates.getByRole('button', { name: 'Thursday, October 29, 2026' }))
  fireEvent.click(dates.getByRole('button', { name: 'Friday, October 30, 2026' }))
  fireEvent.click(dates.getByRole('button', { name: 'Apply' }))
  fireEvent.click(exportPanel.getByRole('button', { name: 'Export CSV' }))
  await act(async () => { await vi.advanceTimersByTimeAsync(2800) })

  expect(create).toHaveBeenCalledWith('CSV', warehouse, { start: '2026-10-29', end: '2026-10-30' }, expect.any(Array))
  expect(exportPanel.getByText('inventory_new-york-central_2026-10-29_2026-10-30.csv')).toBeTruthy()
  fireEvent.click(exportPanel.getByRole('button', { name: 'Export another' }))
  expect(exportPanel.getByRole('button', { name: /^Date range: Oct 29/ })).toBeTruthy()
  expect(exportPanel.getByRole('button', { name: 'Export CSV' })).toBeTruthy()
})

it('marks each inbox as read independently and keeps preview actions enabled', () => {
  const entries = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => entries.set(key, value) })
  const path = window.location.pathname
  render(<TopNavigation />)

  fireEvent.click(screen.getByRole('button', { name: 'Messages' }))
  const messages = within(screen.getByRole('dialog', { name: 'Messages' }))
  expect(messages.getByRole<HTMLButtonElement>('button', { name: 'Open inbox' }).disabled).toBe(false)
  expect(messages.getByRole<HTMLButtonElement>('button', { name: 'New message' }).disabled).toBe(false)
  fireEvent.click(messages.getByRole('button', { name: 'Mark all as read' }))
  expect(messages.getByRole<HTMLButtonElement>('button', { name: 'Mark all as read' }).disabled).toBe(true)
  const unreadMessages = messages.getByRole('radio', { name: /Unread\s+0/ })
  expect(unreadMessages.textContent).toContain('Unread·0')
  expect(messages.getByRole<HTMLButtonElement>('button', { name: 'Sara Kim' }).disabled).toBe(false)

  fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
  const notifications = within(screen.getByRole('dialog', { name: 'Notifications' }))
  expect(notifications.getByRole('radio', { name: /Unread\s+4/ })).toBeTruthy()
  fireEvent.click(notifications.getByRole('button', { name: 'SHP-2044 delivered to WH-01, unread' }))
  expect(notifications.getByRole('radio', { name: /Unread\s+3/ })).toBeTruthy()
  expect(notifications.getByRole<HTMLButtonElement>('button', { name: 'SHP-2044 delivered to WH-01' }).disabled).toBe(false)
  expect(notifications.getByRole<HTMLButtonElement>('button', { name: 'Download' }).disabled).toBe(false)
  fireEvent.click(notifications.getByRole('button', { name: 'Mark all as read' }))
  expect(notifications.getByRole<HTMLButtonElement>('button', { name: 'Mark all as read' }).disabled).toBe(true)
  fireEvent.click(notifications.getByRole('button', { name: 'Notification settings' }))
  expect(screen.getByRole('dialog', { name: 'Notifications' })).toBeTruthy()
  fireEvent.keyDown(notifications.getByRole('button', { name: 'Notification settings' }), { key: 'Escape' })

  fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Account' }))
  const account = within(screen.getByRole('dialog', { name: 'Daniel Moore' }))
  expect(account.queryByRole('button', { name: 'Keyboard shortcuts' })).toBeNull()
  expect(account.getAllByRole<HTMLButtonElement>('button').every(button => !button.disabled)).toBe(true)
  fireEvent.click(account.getByRole('button', { name: 'Sign out' }))
  expect(window.location.pathname).toBe(path)
})
