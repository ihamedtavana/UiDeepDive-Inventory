import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { EmptyState } from './EmptyState'
import { OverviewCard } from './OverviewCard'
import { StatusToast } from './StatusToast'
import { StockCallout } from './StockCallout'
import { SyncStatus } from './SyncStatus'

afterEach(cleanup)

it('shows and announces the reusable error illustration and renders either action', () => {
  render(<EmptyState illustration="error" title="Couldn’t load products" actions={<button>Try again</button>} />)
  expect(within(screen.getByRole('alert')).getByRole('heading').textContent).toBe('Couldn’t load products')
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(document.querySelector('[data-type="error"]')?.getAttribute('aria-hidden')).toBe('true')
})

it('preserves the inline design and exposes the floating callout controls', () => {
  const onDismiss = vi.fn()
  const onAction = vi.fn()
  const { rerender } = render(<StockCallout style="Inline" title="Try later" />)
  expect(screen.getByRole('status').parentElement?.dataset.style).toBe('Inline')
  rerender(<StockCallout style="Floating" title="Try later" tone="warning" action="Retry" onAction={onAction} onDismiss={onDismiss} />)
  expect(screen.getByRole('alert').textContent).toContain('Try later')
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  fireEvent.click(screen.getByRole('button', { name: 'Dismiss callout' }))
  expect(onAction).toHaveBeenCalledOnce()
  expect(onDismiss).toHaveBeenCalledOnce()
})

it('renders a warning toast in flow and supports dismiss', () => {
  const onDismiss = vi.fn()
  render(<StatusToast title="Large export" tone="warning" placement="inline" onDismiss={onDismiss} />)
  expect(screen.getByRole('complementary').dataset.placement).toBe('inline')
  expect(screen.getByRole('alert').textContent).toContain('Large export')
  fireEvent.click(screen.getByRole('button', { name: 'Dismiss status notification' }))
  expect(onDismiss).toHaveBeenCalledOnce()
})

it('calls the supplied retry handler and disables the control while retrying', () => {
  const onRetry = vi.fn()
  const { rerender } = render(<OverviewCard title="Total Products" icon="/icon.svg" error={{ onRetry }} />)
  expect(screen.getByRole('alert').textContent).toBe('Couldn’t load')
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(onRetry).toHaveBeenCalledOnce()
  rerender(<OverviewCard title="Total Products" icon="/icon.svg" error={{ onRetry, isRetrying: true }} />)
  expect((screen.getByRole('button', { name: 'Retrying…' }) as HTMLButtonElement).disabled).toBe(true)
})

it('renders the existing failed sync badge as a standalone state', () => {
  render(<SyncStatus state="Failed" />)
  expect(screen.getByText('Sync failed')).toBeTruthy()
})
