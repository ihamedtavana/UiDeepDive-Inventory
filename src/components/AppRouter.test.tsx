import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AppRouter } from './AppRouter'

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('scrollTo', vi.fn())
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

const elapsed = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

it('links desktop breadcrumb ancestors to the current warehouse routes', () => {
  window.history.replaceState(null, '', '/warehouses/fra/shelves/A1')
  render(<AppRouter />)
  const breadcrumb = () => within(screen.getByRole('navigation', { name: 'Breadcrumb' }))
  expect(breadcrumb().getByText('Shelf A1').getAttribute('aria-current')).toBe('page')
  expect(breadcrumb().queryByRole('link', { name: 'Shelf A1' })).toBeNull()
  expect(breadcrumb().getByRole('link', { name: 'Frankfurt Hub' }).getAttribute('href')).toBe('/warehouses/fra/switch')
  const warehouse = breadcrumb().getByRole('link', { name: 'Warehouse' })
  expect(warehouse.getAttribute('href')).toBe('/warehouses/fra/dashboard')
  fireEvent.click(warehouse)
  expect(window.location.pathname).toBe('/warehouses/fra/dashboard')
  expect(breadcrumb().getByText('Inventory').getAttribute('aria-current')).toBe('page')
  fireEvent.click(breadcrumb().getByRole('link', { name: 'Frankfurt Hub' }))
  expect(window.location.pathname).toBe('/warehouses/fra/switch')
  expect(screen.getByRole('heading', { name: 'Switch warehouse' })).toBeTruthy()
})

it('shows each inventory skeleton once per page load and shares the dashboard cache across aliases', () => {
  const view = render(<StrictMode><AppRouter pageLoadDelay={500} /></StrictMode>)
  expect(screen.getByRole('region', { name: 'Loading inventory dashboard', busy: true })).toBeTruthy()
  elapsed(499)
  expect(screen.queryByRole('button', { name: 'View Shelf A1' })).toBeNull()
  elapsed(1)
  fireEvent.click(screen.getByRole('button', { name: 'View Shelf A1' }))
  expect(screen.getByRole('region', { name: 'Loading shelf A1', busy: true })).toBeTruthy()
  elapsed(500)
  const shelfHeading = () => screen.getByRole('heading', { name: 'Shelf A1 · Graphics Cards' })
  expect(document.activeElement).toBe(shelfHeading())
  fireEvent.click(screen.getByRole('button', { name: 'All shelves' }))
  expect(window.location.pathname).toBe('/warehouses/nyc/dashboard')
  expect(screen.queryByRole('region', { name: 'Loading inventory dashboard' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'View Shelf A1' }))
  expect(shelfHeading()).toBeTruthy()
  expect(screen.queryByRole('region', { name: 'Loading shelf A1' })).toBeNull()

  view.unmount()
  render(<AppRouter pageLoadDelay={500} />)
  expect(screen.getByRole('region', { name: 'Loading shelf A1' })).toBeTruthy()
})

it('only caches completed routes and retains the cache across workspaces and authentication', () => {
  const visit = (path: string) => act(() => {
    window.history.pushState(null, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  window.history.replaceState(null, '', '/shipments-on-road')
  render(<AppRouter pageLoadDelay={500} />)
  expect(screen.getByRole('region', { name: 'Loading shipments on road' })).toBeTruthy()
  elapsed(250)
  visit('/switch-warehouse')
  expect(screen.getByRole('region', { name: 'Loading switch warehouse' })).toBeTruthy()
  elapsed(500)
  expect(screen.getByRole('heading', { name: 'Switch warehouse' })).toBeTruthy()
  visit('/warehouses/nyc/shipments')
  expect(screen.getByRole('region', { name: 'Loading shipments on road' })).toBeTruthy()
  elapsed(500)
  expect(screen.getByRole('heading', { name: 'Shipments on road' })).toBeTruthy()
  visit('/login')
  expect(screen.getByRole('status', { name: 'Loading account page' })).toBeTruthy()
  elapsed(500)
  expect(screen.getByLabelText('Work email')).toBeTruthy()
  visit('/shipments-on-road')
  expect(screen.getByRole('heading', { name: 'Shipments on road' })).toBeTruthy()
  visit('/login')
  expect(screen.getByLabelText('Work email')).toBeTruthy()
})
