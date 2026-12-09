import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ProductsSection } from './ProductsSection'
import type { StockDelivery } from './stockInventory'

const delivery: StockDelivery = {
  id: 'test-delivery', sku: 'GPU-0107', warehouse: 'New York Central', shelf: 'A1',
  allocations: [{ bin: 'A1-L1-S1', quantity: 7 }],
  details: { supplier: 'Atlas Components', reference: '', receivedOn: '', batch: '', note: '' }, savedAt: 0,
}

beforeEach(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value(this: HTMLDialogElement) { this.open = true } })
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value(this: HTMLDialogElement) { this.open = false } })
  }
})
afterEach(cleanup)

function renderProducts(shelf?: string) {
  render(<ProductsSection warehouse="New York Central" period="30 days" deliveries={[delivery]} shelf={shelf} onAddStock={vi.fn()} />)
}

it('previews filter results in a modal, applies them to the table, and removes the applied filters', async () => {
  renderProducts()
  const trigger = screen.getByRole('button', { name: 'Filter' })
  trigger.focus()
  fireEvent.click(trigger)
  const panel = screen.getByRole('dialog', { name: 'Filters' })
  expect(panel.getAttribute('aria-modal')).toBe('true')
  fireEvent.click(within(panel).getByRole('button', { name: 'Graphics Cards · 12' }))
  fireEvent.click(within(panel).getByRole('button', { name: 'Supplier: All suppliers' }))
  fireEvent.click(within(panel).getByRole('option', { name: 'Atlas Components' }))
  expect(screen.getByText('Radeon RX 7900 XTX')).toBeTruthy()
  fireEvent.click(within(panel).getByRole('button', { name: 'Show 1 product' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(screen.getByText('GeForce RTX 4070 Super')).toBeTruthy()
  expect(screen.queryByText('Radeon RX 7900 XTX')).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filter · 2' }))
  fireEvent.click(screen.getByRole('button', { name: 'Remove Supplier: Atlas Components' }))
  expect(screen.getByText('Radeon RX 7900 XTX')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))
  expect(screen.getByRole('button', { name: 'Filter' })).toBeTruthy()
})

it('discards a draft on Escape and blocks a reversed stock range', async () => {
  renderProducts()
  const trigger = screen.getByRole('button', { name: 'Filter' })
  trigger.focus()
  fireEvent.click(trigger)
  const panel = screen.getByRole('dialog')
  fireEvent.change(within(panel).getByRole('spinbutton', { name: 'Min' }), { target: { value: '11' } })
  const maximum = within(panel).getByRole('spinbutton', { name: 'Max' })
  fireEvent.change(maximum, { target: { value: '3' } })
  expect(within(panel).getByRole<HTMLButtonElement>('button', { name: 'Show 0 products' }).disabled).toBe(true)
  fireEvent(panel, new Event('cancel', { cancelable: true }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(document.activeElement).toBe(trigger)
  fireEvent.click(trigger)
  expect(screen.getByRole<HTMLInputElement>('spinbutton', { name: 'Min' }).value).toBe('')
})

it('sorts stock in both directions across pages while preserving the shelf and search filters', () => {
  renderProducts('A1')
  const sort = screen.getByRole('button', { name: 'Stock' })
  const quantities = () => [...screen.getByRole('table').querySelectorAll('tbody td[data-label="Stock"] strong')].map(cell => Number(cell.textContent))
  fireEvent.click(sort)
  expect(sort.closest('th')?.getAttribute('aria-sort')).toBe('ascending')
  expect(quantities()).toEqual(quantities().sort((a, b) => a - b))
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
  fireEvent.click(sort)
  expect(sort.closest('th')?.getAttribute('aria-sort')).toBe('descending')
  expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page')
  expect(quantities()).toEqual(quantities().sort((a, b) => b - a))
  const search = screen.getByRole('textbox', { name: 'Search products' })
  fireEvent.change(search, { target: { value: 'A1-L1-S1' } })
  expect(screen.getByText('GeForce RTX 4070 Super')).toBeTruthy()
  expect(screen.queryByText('PRO Z790-A')).toBeNull()
  fireEvent.change(search, { target: { value: 'no matching sku' } })
  const emptyState = screen.getByRole('heading', { name: 'No matching products' }).closest('.empty-state')
  expect(emptyState?.getAttribute('data-illustration')).toBe('search')
  expect(screen.queryByText('Showing 0 of 0 products')).toBeNull()
  expect(screen.queryByRole('navigation', { name: 'Product pages' })).toBeNull()
  fireEvent.change(search, { target: { value: '' } })
  expect(screen.getByRole('navigation', { name: 'Product pages' })).toBeTruthy()
})
