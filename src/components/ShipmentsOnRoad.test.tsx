import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'
afterEach(cleanup)
it('opens shipments from View All, selects only on activation, searches, and returns with Escape', () => {
 render(<App/>)
 fireEvent.click(screen.getByRole('button',{name:'View All'}))
 expect(screen.getByRole('heading',{name:'Shipments on road'})).toBeTruthy()
 const cards=screen.getByRole('group',{name:'Shipments on road'})
 const second=within(cards).getByRole('button',{name:/SHP-2042/})
 fireEvent.mouseEnter(second); second.focus()
 expect(screen.getByRole('region',{name:'Route map for SHP-2043'})).toBeTruthy()
 fireEvent.click(second)
 expect(screen.getByRole('region',{name:'Route map for SHP-2042'})).toBeTruthy()
 expect(second.getAttribute('aria-pressed')).toBe('true')
 fireEvent.change(screen.getByRole('textbox',{name:'Search shipments'}),{target:{value:'Berlin'}})
 expect(within(cards).getAllByRole('button')).toHaveLength(1)
 expect(screen.getByRole('region',{name:'Route map for SHP-2042'})).toBeTruthy()
 fireEvent.change(screen.getByRole('textbox',{name:'Search shipments'}),{target:{value:'does not exist'}})
 expect(screen.getByText('No shipments match “does not exist”.')).toBeTruthy()
 fireEvent.keyDown(document,{key:'Escape'})
 expect(screen.getByRole('button',{name:'View All'})).toBeTruthy()
})
it('opens from the sidebar and returns to the same warehouse', () => {
 render(<App path="/warehouses/fra/dashboard"/>)
 fireEvent.click(screen.getByRole('button',{name:/^Shipments/}))
 expect(screen.getByRole('heading',{name:'Shipments on road'})).toBeTruthy()
 fireEvent.click(screen.getByRole('button',{name:'Back to dashboard'}))
 expect(screen.getByRole('heading',{name:'Frankfurt Hub'})).toBeTruthy()
})
it('supports direct shipment routes', () => {
 render(<App path="/warehouses/fra/shipments"/>)
 expect(screen.getByRole('region',{name:'Route map for SHP-2043'})).toBeTruthy()
})

it('retains the shipment and its list filter across mobile and desktop layouts', () => {
 vi.stubGlobal('innerWidth', 390)
 try {
   render(<App path="/warehouses/fra/shipments" />)
   const search = screen.getByRole<HTMLInputElement>('textbox', { name: 'Search shipments' })
   fireEvent.change(search, { target: { value: 'Berlin' } })
   const shipment = screen.getByRole('button', { name: /SHP-2041/ })
   fireEvent.click(shipment)
   expect(screen.getByRole('button', { name: 'Map' }).getAttribute('aria-pressed')).toBe('true')
   expect(screen.getByRole('region', { name: 'Route map for SHP-2041' })).toBeTruthy()

   for (const width of [1440, 768]) {
     vi.stubGlobal('innerWidth', width)
     fireEvent.resize(window)
   }
   fireEvent.click(screen.getByRole('button', { name: 'List' }))
   expect(search.value).toBe('Berlin')
   expect(shipment.getAttribute('aria-pressed')).toBe('true')
 } finally {
   vi.unstubAllGlobals()
 }
})

