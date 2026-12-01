import { cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Sidebar } from './Sidebar'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const props = { selectedWarehouse: 'New York Central', deliveries: [], onOpenWarehouse: vi.fn() }

it('suggests destinations across the site without filtering the sidebar shelves', () => {
  const onSearchNavigate = vi.fn()
  render(<Sidebar {...props} onSearchNavigate={onSearchNavigate} />)
  const input = screen.getByRole('combobox', { name: 'Search site' })
  const shelves = within(screen.getByRole('region', { name: 'Shelves' }))
  fireEvent.change(input, { target: { value: 'Graphic Card' } })
  expect(shelves.getAllByRole('button')).toHaveLength(8)
  expect(screen.getByRole('option', { name: 'Graphics Cards · Shelf A1 Shelf · New York Central' })).toBeTruthy()
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onSearchNavigate).toHaveBeenCalledWith(expect.objectContaining({ path: '/warehouses/nyc/shelves/A1' }))
  expect(screen.queryByRole('listbox')).toBeNull()
  fireEvent.change(input, { target: { value: 'unknown product' } })
  expect(screen.getByRole('status').textContent).toContain('No results found')
  fireEvent.keyDown(input, { key: 'Escape' })
  expect(screen.queryByRole('listbox')).toBeNull()
})

it('colors shelves from total inventory and updates after deliveries or warehouse changes', () => {
  const { rerender } = render(<Sidebar {...props} />)
  const status = (name: string) => screen.getByRole('button', { name }).querySelector('.status')?.getAttribute('title')
  expect(status('Graphic Cards A1')).toBe('In Stock')
  expect(status('Motherboards A3')).toBe('Low Stock')
  expect(status('Cooling Systems C2')).toBe('Out Of Stock')
  rerender(<Sidebar {...props} deliveries={[{ id: 'receipt', sku: 'COL-0101', warehouse: 'New York Central', shelf: 'C2', allocations: [{ bin: 'C2-L3-S1', quantity: 1 }], savedAt: Date.now(), details: { supplier: '', reference: '', receivedOn: '', batch: '', note: '' } }]} />)
  expect(status('Cooling Systems C2')).toBe('Low Stock')
  rerender(<Sidebar {...props} selectedWarehouse="Empty warehouse" />)
  expect(status('Graphic Cards A1')).toBe('Out Of Stock')
})

it('expands a collapsed workspace search with Ctrl+K and focuses it', async () => {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => window.setTimeout(() => callback(0), 0))
  render(<Sidebar {...props} isShipments />)
  expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeTruthy()
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('combobox', { name: 'Search site' })))
})
