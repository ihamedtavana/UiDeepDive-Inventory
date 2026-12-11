import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { DemoControls } from './DemoControls'
import { DemoProvider } from './DemoProvider'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function renderDemo(path?: string) {
  const setItem = vi.fn()
  vi.stubGlobal('innerWidth', 1440)
  vi.stubGlobal('localStorage', { getItem: () => null, setItem })
  render(<DemoProvider><App path={path} /><DemoControls /></DemoProvider>)
  return { setItem, trigger: screen.getByRole('button', { name: 'Demo states' }) }
}

function highlightedSection() {
  return document.querySelector('[data-demo-highlight]')?.getAttribute('data-demo-highlight')
}

function mockDialog() {
  if (!HTMLDialogElement.prototype.showModal) {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value(this: HTMLDialogElement) { this.open = true } })
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value(this: HTMLDialogElement) { this.open = false } })
  }
}

it.each([
  ['/warehouses/nyc/switch', 'Warehouse switcher', 'Loading warehouse picker', 'Loading switch warehouse'],
  ['/warehouses/nyc/shipments', 'Shipments page', 'Loading shipments', 'Loading shipments on road'],
])('previews and resets the loading state on %s', (path, groupName, scenario, loadingLabel) => {
  const { trigger } = renderDemo(path)
  fireEvent.click(trigger)
  const demo = within(screen.getByRole('region', { name: 'Demo states' }))
  expect(demo.queryByText('Inventory page')).toBeNull()
  expect(demo.queryByText('Shelf page')).toBeNull()
  const groupTitle = demo.getByText(groupName)
  if (groupTitle.closest('summary')) fireEvent.click(groupTitle)
  const group = within(demo.getByRole('group', { name: groupName }))
  fireEvent.click(group.getByRole('button', { name: scenario }))
  expect(screen.getByRole('region', { name: loadingLabel }).getAttribute('aria-busy')).toBe('true')
  expect(highlightedSection()).toBe(screen.getByRole('main', { name: 'Workspace' }).id)
  fireEvent.click(group.getByRole('button', { name: 'Default' }))
  expect(screen.queryByRole('region', { name: loadingLabel })).toBeNull()
})

it('previews a shelf bin fill, highlights its grid, and resets it independently', () => {
  const { trigger, setItem } = renderDemo()
  fireEvent.click(trigger)
  const demo = within(screen.getByRole('region', { name: 'Demo states' }))
  expect(demo.queryByRole('group', { name: 'Shelf bins' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'View Shelf A1' }))
  const shelf = within(screen.getByRole('region', { name: 'Shelf A1 · Graphics Cards' }))

  fireEvent.click(demo.getByText('Products'))
  fireEvent.click(demo.getByRole('button', { name: 'No products' }))
  fireEvent.click(demo.getByText('Shelf bins'))
  const bins = within(demo.getByRole('group', { name: 'Shelf bins' }))
  fireEvent.click(bins.getByRole('button', { name: 'No bins' }))
  expect(shelf.queryAllByRole('button', { name: /Manage stock/ })).toHaveLength(0)
  fireEvent.click(bins.getByRole('button', { name: 'Stock added' }))

  expect(shelf.getByRole('status').textContent).toContain('191 of 288 units. 66%')
  const grid = shelf.getAllByRole('button', { name: /Manage stock/ })[0].closest('.shelf-bin-grid')!
  expect(highlightedSection()).toBe(grid.id)
  expect(grid.querySelectorAll('.stock-product-model-slots [style*="animation-delay"]')).toHaveLength(5)
  expect(setItem).not.toHaveBeenCalled()

  fireEvent.click(bins.getByRole('button', { name: 'Default' }))
  expect(shelf.getByRole('status').textContent).toContain('186 of 288 units. 65%')
  expect(grid.querySelectorAll('.stock-product-model-slots [style*="animation-delay"]')).toHaveLength(0)
  expect(screen.getByText('No products yet')).toBeTruthy()
})

it('lists an open notification panel without dismissing it or marking anything read', () => {
  const { trigger, setItem } = renderDemo()
  fireEvent.click(trigger)
  const demo = () => within(screen.getByRole('region', { name: 'Demo states' }))
  expect(demo().queryByRole('group', { name: 'Notifications' })).toBeNull()

  const notifications = screen.getByRole('button', { name: 'Notifications' })
  fireEvent.pointerDown(notifications)
  fireEvent.click(notifications)
  const popover = screen.getByRole('dialog', { name: 'Notifications' })
  fireEvent.pointerDown(trigger)
  fireEvent.click(trigger)
  const empty = demo().getByRole('button', { name: 'No mentions' })
  fireEvent.pointerDown(empty)
  fireEvent.click(empty)
  expect(within(popover).getByText('No mentions yet')).toBeTruthy()
  expect(notifications.getAttribute('aria-expanded')).toBe('true')
  expect(setItem).not.toHaveBeenCalled()

  expect(demo().getByRole('button', { name: 'No mentions' }).getAttribute('aria-pressed')).toBe('true')
  expect(highlightedSection()).toBe(popover.id)
  fireEvent.click(demo().getByRole('button', { name: 'No unread notifications' }))
  expect(within(popover).queryByText('No mentions yet')).toBeNull()
  fireEvent.click(within(demo().getByRole('group', { name: 'Notifications' })).getByRole('button', { name: 'Default' }))
  expect(demo().getByRole('button', { name: 'No mentions' }).getAttribute('aria-pressed')).toBe('false')
  fireEvent.pointerDown(document.body)
  expect(screen.queryByRole('dialog', { name: 'Notifications' })).toBeNull()
})

it('outlines the expanded page section and keeps it open while switching scenarios', () => {
  const { trigger } = renderDemo()
  const products = screen.getByRole('heading', { name: 'Products' }).closest('section')!
  fireEvent.click(trigger)
  const demo = within(screen.getByRole('region', { name: 'Demo states' }))
  const summary = demo.getByText('Products')
  fireEvent.click(summary)
  expect(highlightedSection()).toBe(products.id)

  fireEvent.click(demo.getByRole('button', { name: 'No products' }))
  expect(within(products).getByText('No products yet').closest('.empty-state')?.getAttribute('data-illustration')).toBe('products')
  expect(products.querySelector('.table-footer')).toBeNull()
  fireEvent.click(demo.getByRole('button', { name: 'No matching products' }))
  expect(within(products).getByText('No matching products').closest('.empty-state')?.getAttribute('data-illustration')).toBe('search')
  expect(products.querySelector('.table-footer')).toBeNull()
  expect(summary.closest('details')?.hasAttribute('open')).toBe(true)
  expect(highlightedSection()).toBe(products.id)

  const guide = demo.getByRole('switch', { name: 'Section guide' })
  fireEvent.click(guide)
  expect(guide.getAttribute('aria-checked')).toBe('false')
  expect(highlightedSection()).toBeUndefined()
  expect(within(products).getByText('No matching products')).toBeTruthy()
  fireEvent.click(guide)
  expect(guide.getAttribute('aria-checked')).toBe('true')
  expect(highlightedSection()).toBe(products.id)

  const minimize = demo.getByRole('button', { name: 'Minimize' })
  minimize.focus()
  fireEvent.click(minimize)
  expect(screen.queryByRole('region', { name: 'Demo states' })).toBeNull()
  expect(document.activeElement).toBe(trigger)
  expect(within(products).getByText('No matching products')).toBeTruthy()
  expect(highlightedSection()).toBeUndefined()

  fireEvent.click(trigger)
  const reopened = within(screen.getByRole('region', { name: 'Demo states' }))
  expect(reopened.getByRole('button', { name: 'No matching products' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(reopened.getByText('Products'))
  expect(highlightedSection()).toBeUndefined()
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
})

it('keeps independent section previews active and restores them after a page loading preview', () => {
  const { trigger } = renderDemo()
  fireEvent.click(trigger)
  const demo = within(screen.getByRole('region', { name: 'Demo states' }))
  const products = within(screen.getByRole('heading', { name: 'Products' }).closest('section')!)
  const restock = within(screen.getByRole('heading', { name: 'Needs Restock' }).closest('section')!)

  fireEvent.click(demo.getByText('Products'))
  fireEvent.click(demo.getByRole('button', { name: 'No products' }))
  fireEvent.click(demo.getByText('Needs Restock'))
  fireEvent.click(demo.getByRole('button', { name: 'Couldn’t load the restock list' }))
  expect(products.getByText('No products yet')).toBeTruthy()
  expect(restock.getByRole('alert')).toBeTruthy()
  expect(demo.getByText('2 previews active')).toBeTruthy()

  fireEvent.click(demo.getByText('Inventory page'))
  fireEvent.click(demo.getByRole('button', { name: 'Loading inventory' }))
  expect(screen.getByRole('region', { name: 'Loading inventory dashboard' })).toBeTruthy()
  fireEvent.click(within(demo.getByRole('group', { name: 'Inventory page' })).getByRole('button', { name: 'Default' }))
  expect(screen.queryByRole('region', { name: 'Loading inventory dashboard' })).toBeNull()
  expect(products.getByText('No products yet')).toBeTruthy()
  expect(restock.getByRole('alert')).toBeTruthy()

  fireEvent.click(restock.getByRole('button', { name: 'Try again' }))
  expect(restock.queryByRole('alert')).toBeNull()
  expect(products.getByText('No products yet')).toBeTruthy()
  fireEvent.click(demo.getByRole('button', { name: 'Reset all' }))
  expect(products.queryByText('No products yet')).toBeNull()
})

it('previews and resets a select field error independently from its empty menu', () => {
  mockDialog()
  const { trigger } = renderDemo()
  fireEvent.click(screen.getByRole('button', { name: 'New Movement' }))
  const dialog = within(screen.getByRole('dialog', { name: 'New movement' }))
  const demoButton = dialog.getByRole('button', { name: 'Demo states' })
  const product = dialog.getByRole('button', { name: 'Product: Select product' })
  const field = product.closest('.dropdown')!

  fireEvent.click(demoButton)
  const controls = () => within(dialog.getByRole('region', { name: 'Demo states' }))
  const fieldGroup = () => within(controls().getByRole('group', { name: 'Product field' }))
  expect(controls().queryByRole('group', { name: 'Product' })).toBeNull()
  fireEvent.click(fieldGroup().getByText('Product field'))
  fireEvent.click(fieldGroup().getByRole('button', { name: 'Field error' }))
  expect(product.getAttribute('aria-invalid')).toBe('true')
  expect(highlightedSection()).toBe(field.id)
  expect(product.getAttribute('aria-describedby')).toBe(dialog.getByText('Choose a valid option for product.').id)

  fireEvent.click(controls().getByRole('button', { name: 'Minimize' }))
  fireEvent.click(product)
  fireEvent.click(demoButton)
  const menuGroup = within(controls().getByRole('group', { name: 'Product' }))
  fireEvent.click(menuGroup.getByText('Product', { exact: true }))
  fireEvent.click(menuGroup.getByRole('button', { name: 'No options' }))
  expect(dialog.getByText('No matching products.')).toBeTruthy()
  expect(highlightedSection()).toBe(field.querySelector('.dropdown-popup')?.id)

  fireEvent.click(menuGroup.getByRole('button', { name: 'Default' }))
  expect(dialog.queryByText('No matching products.')).toBeNull()
  expect(product.getAttribute('aria-invalid')).toBe('true')
  fireEvent.click(fieldGroup().getByText('Product field'))
  fireEvent.click(fieldGroup().getByRole('button', { name: 'Default' }))
  expect(product.hasAttribute('aria-invalid')).toBe(false)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})

it('previews a stock save failure inside the drawer without writing to inventory', () => {
  mockDialog()
  const { setItem, trigger } = renderDemo()
  fireEvent.click(trigger)
  const pageDemo = within(screen.getByRole('region', { name: 'Demo states' }))
  fireEvent.click(pageDemo.getByText('Products'))
  fireEvent.click(pageDemo.getByRole('button', { name: 'No products' }))
  const addStock = screen.getAllByRole('button', { name: 'Add stock' })[0]
  fireEvent.pointerDown(addStock)
  fireEvent.click(addStock)
  const dialog = screen.getByRole('dialog', { name: 'Add stock' })
  const drawer = within(dialog)
  const header = dialog.querySelector('header')!
  const headerControls = within(header)
  const demoButton = headerControls.getByRole('button', { name: 'Demo states' })
  const closeButton = headerControls.getByRole('button', { name: 'Close Add stock' })
  expect(headerControls.getByRole('heading', { name: 'Add stock' })).toBeTruthy()
  expect(header.querySelector('p')).toBeNull()

  fireEvent.click(demoButton)
  expect(drawer.queryByRole('group', { name: 'Products' })).toBeNull()
  fireEvent.click(drawer.getByRole('button', { name: 'Save failed' }))
  expect(headerControls.getByRole('heading', { name: 'Review and confirm' })).toBeTruthy()
  expect(header.querySelector('p')).toBeNull()
  expect(drawer.getByText('Stock wasn’t added')).toBeTruthy()
  expect(drawer.getByRole('region', { name: 'Demo states' })).toBeTruthy()
  expect(highlightedSection()).toBe(screen.getByRole('dialog', { name: 'Review and confirm' }).id)

  fireEvent.click(drawer.getByRole('button', { name: 'Stock added' }))
  expect(headerControls.getByRole('heading', { name: 'Stock added' })).toBeTruthy()
  expect(header.querySelector('p')).toBeNull()
  expect(headerControls.getByRole('button', { name: 'Demo states' })).toBe(demoButton)
  expect(headerControls.getByRole('button', { name: 'Close Add stock' })).toBe(closeButton)

  fireEvent.click(drawer.getByRole('button', { name: 'Reset all' }))
  expect(drawer.getByRole('heading', { name: 'Add stock' })).toBeTruthy()
  expect(screen.getByText('No products yet')).toBeTruthy()
  expect(setItem).not.toHaveBeenCalled()
})
