import { cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { searchSite } from './siteSearch'

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => window.setTimeout(() => callback(0), 0))
  vi.stubGlobal('cancelAnimationFrame', window.clearTimeout)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

it('finds pages, warehouses, shelves, products and shipments with valid destinations', () => {
  const first = (query: string) => searchSite(query, 'New York Central')[0]
  expect(first('Graphic Card').path).toBe('/warehouses/nyc/shelves/A1')
  expect(first('Frankfurt Graphic Card').path).toBe('/warehouses/fra/shelves/A1')
  expect(first('A1-L2-S3').productSku).toBe('GPU-0107')
  expect(first('gpu-0107').productSku).toBe('GPU-0107')
  expect(first('London').path).toBe('/warehouses/lon/dashboard')
  expect(first('Products').section).toBe('products')
  expect(first('Stock movements').section).toBe('movements')
  expect(first('SHP-2044').shipmentId).toBe('SHP-2044')
  expect(searchSite('unknown xyz', 'New York Central')).toEqual([])
})

it('opens a product result with the matching SKU visible and clears it on manual shelf navigation', async () => {
  render(<App />)
  const input = screen.getByRole('combobox', { name: 'Search site' })
  fireEvent.change(input, { target: { value: 'GPU-0107' } })
  fireEvent.click(screen.getByRole('option', { name: 'GeForce RTX 4070 Super Product · GPU-0107 · New York Central' }))
  const search = screen.getByRole('textbox', { name: 'Search products' }) as HTMLInputElement
  expect(search.value).toBe('GPU-0107')
  await waitFor(() => expect(document.activeElement).toBe(search))
  fireEvent.click(screen.getByRole('button', { name: 'Processors A2' }))
  expect((screen.getByRole('textbox', { name: 'Search products' }) as HTMLInputElement).value).toBe('')
  expect(screen.getByRole('heading', { name: 'Shelf A2 · Processors' })).toBeTruthy()
})

it('supports keyboard selection, Escape and outside-click dismissal', () => {
  render(<App />)
  const input = screen.getByRole('combobox', { name: 'Search site' })
  fireEvent.change(input, { target: { value: 'GPU-0107' } })
  const initial = input.getAttribute('aria-activedescendant')
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  expect(input.getAttribute('aria-activedescendant')).not.toBe(initial)
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByText('Frankfurt Hub')).toBeTruthy()
  fireEvent.change(input, { target: { value: 'shipments' } })
  fireEvent.keyDown(input, { key: 'Escape' })
  expect(screen.queryByRole('listbox')).toBeNull()
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  expect(screen.getByRole('listbox')).toBeTruthy()
  fireEvent.pointerDown(document.body)
  expect(screen.queryByRole('listbox')).toBeNull()
})

it('opens the selected shipment rather than the default route', async () => {
  render(<App />)
  fireEvent.change(screen.getByRole('combobox', { name: 'Search site' }), { target: { value: 'SHP-2044' } })
  fireEvent.keyDown(screen.getByRole('combobox', { name: 'Search site' }), { key: 'Enter' })
  await waitFor(() => expect(screen.getByRole('region', { name: 'Route map for SHP-2044' })).toBeTruthy())
})
