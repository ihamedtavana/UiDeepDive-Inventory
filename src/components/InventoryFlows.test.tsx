import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ExportInventory } from './ExportInventory'
import { NewMovement } from './NewMovement'
import { TopNavigation } from './TopNavigation'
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

it('separates product selection from search without scrolling the movement dialog', async () => {
  const scrollIntoView = vi.fn()
  const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })
  try {
    render(<NewMovement warehouse={warehouse} deliveries={[]} onInventoryChange={() => {}} onClose={() => {}} />)
    const dialog = within(screen.getByRole('dialog', { name: 'New movement' }))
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
  fireEvent.change(amount, { target: { value: '2' } })
  fireEvent.change(form.getByRole('textbox', { name: 'Reference' }), { target: { value: 'ORD-DEMO' } })
  fireEvent.click(form.getByRole('button', { name: 'Record movement' }))
  expect(form.getByRole<HTMLButtonElement>('button', { name: 'Recording…' }).disabled).toBe(true)
  await act(async () => { await vi.advanceTimersByTimeAsync(500) })

  const receipt = within(screen.getByRole('dialog', { name: 'Movement recorded' }))
  expect(receipt.getByRole('status').textContent).toContain('2 units dispatched')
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
  expect(messages.getByRole('button', { name: /Unread\s+0/ })).toBeTruthy()
  expect(messages.getByRole<HTMLButtonElement>('button', { name: 'Sara Kim' }).disabled).toBe(false)

  fireEvent.click(screen.getByRole('button', { name: 'Notifications' }))
  const notifications = within(screen.getByRole('dialog', { name: 'Notifications' }))
  expect(notifications.getByRole('button', { name: /Unread\s+4/ })).toBeTruthy()
  fireEvent.click(notifications.getByRole('button', { name: 'SHP-2044 delivered to WH-01, unread' }))
  expect(notifications.getByRole('button', { name: /Unread\s+3/ })).toBeTruthy()
  expect(notifications.getByRole<HTMLButtonElement>('button', { name: 'SHP-2044 delivered to WH-01' }).disabled).toBe(false)
  expect(notifications.getByRole<HTMLButtonElement>('button', { name: 'Download' }).disabled).toBe(false)
  fireEvent.click(notifications.getByRole('button', { name: 'Notification settings' }))
  expect(screen.getByRole('dialog', { name: 'Notifications' })).toBeTruthy()
  fireEvent.keyDown(notifications.getByRole('button', { name: 'Notification settings' }), { key: 'Escape' })

  fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Account' }))
  const account = within(screen.getByRole('dialog', { name: 'Daniel Moore' }))
  expect(account.getAllByRole<HTMLButtonElement>('button').every(button => !button.disabled)).toBe(true)
  fireEvent.click(account.getByRole('button', { name: 'Sign out' }))
  expect(window.location.pathname).toBe(path)
})
