import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { SiteSearchResult } from './siteSearch'
import type { Period } from './Tab'
import { useDashboardLayout } from './useDashboardLayout'
import { Sidebar } from './Sidebar'
import { TopNavigation } from './TopNavigation'
import { OverviewTabsDefault } from './OverviewTabsDefault'
import { OverviewCards } from './OverviewCards'
import { ShelfSection } from './ShelfSection'
import './ShelfDetail.css'
import { WarehouseOverview } from './WarehouseOverview'
import { InventoryActivity } from './InventoryActivity'
import { ProductsSection } from './ProductsSection'
import type { DateRange } from './CustomDateRange'
import { AddStockPanel } from './AddStockPanel'
import { readStockDeliveries, type StockProduct } from './stockInventory'
import { StockCallout } from './StockCallout'
import { ShipmentsOnRoad } from './ShipmentsOnRoad'
import { SwitchWarehouse } from './SwitchWarehouse'
import { warehouseCatalog, warehouseById, dashboardPath, switchPath } from './warehouseCatalog'
let activeTransition: ViewTransition | undefined
let transitionVersion = 0

export function cancelWarehouseTransition() {
  transitionVersion += 1
  activeTransition?.skipTransition()
  activeTransition = undefined
  delete document.documentElement.dataset.warehouseTransition
}

function transitionWarehouse(update: () => void, isEntering: boolean) {
  cancelWarehouseTransition()
  if (!document.startViewTransition || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { update(); return }
  const version = transitionVersion
  document.documentElement.dataset.warehouseTransition = isEntering ? 'enter' : 'exit'
  const transition = document.startViewTransition(() => { if (version === transitionVersion) flushSync(update) })
  activeTransition = transition
  void transition.finished.catch(() => {}).finally(() => {
    if (activeTransition === transition) { activeTransition = undefined; delete document.documentElement.dataset.warehouseTransition }
  })
}
export function App({ path = '/dashboard', onNavigate }: { path?: string; onNavigate?: (path: string) => void }) {
  const [localPath, setLocalPath] = useState(path)
  const activePath = onNavigate ? path : localPath
  const layout = useDashboardLayout()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  useLayoutEffect(() => setIsDrawerOpen(false), [activePath, layout])
  const routeWarehouse = warehouseById(activePath.split('/')[2] ?? '')
  const currentWarehouse = routeWarehouse ?? warehouseCatalog[0]
  const warehouse = currentWarehouse.name
  const selectedShelf = activePath.match(/\/shelves\/([^/]+)$/)?.[1]
  const openShelf = (code: string) => { if (!selectedShelf) localDashboardScroll.current = window.scrollY; navigate(`/warehouses/${currentWarehouse.id}/shelves/${code}`) }
  const closeShelf = () => navigate(dashboardPath(currentWarehouse.id))
  const previousShelf = useRef(selectedShelf)
  const localDashboardScroll = useRef(0)
  useLayoutEffect(() => {
    let focusFrame: number | undefined
    if (!onNavigate && previousShelf.current !== selectedShelf) window.scrollTo(0, selectedShelf ? 0 : localDashboardScroll.current)
    if (previousShelf.current && !selectedShelf) {
      const code = previousShelf.current
      const restoreFocus = () => document.querySelector<HTMLButtonElement>(`[aria-label="View Shelf ${code}"]`)?.focus({ preventScroll: true })
      restoreFocus()
      // Native dialog/history restoration finishes after the route's DOM commit.
      focusFrame = requestAnimationFrame(restoreFocus)
    }
    previousShelf.current = selectedShelf
    return () => { if (focusFrame !== undefined) cancelAnimationFrame(focusFrame) }
  }, [selectedShelf, onNavigate])
  const isSwitching = activePath.endsWith('/switch')
  const isShipments = activePath.endsWith('/shipments') || activePath === '/shipments-on-road'
  const isWorkspace = isSwitching || isShipments
  const shipmentOpener = useRef<HTMLElement | null>(null)
  const openShipments = () => { shipmentOpener.current = document.activeElement as HTMLElement; navigate(`/warehouses/${currentWarehouse.id}/shipments`) }
  const navigate = (next: string, update?: () => void) => {
    setIsDrawerOpen(false)
    if (next === activePath) return
    const commit = () => { setSearchTarget(null); update?.(); if (onNavigate) onNavigate(next); else setLocalPath(next) }
    // Shelf routes commit immediately; warehouse animations defer their update.
    if (selectedShelf || next.includes('/shelves/') || (!isWorkspace && !next.endsWith('/switch') && !next.endsWith('/shipments'))) {
      cancelWarehouseTransition()
      commit()
    } else transitionWarehouse(commit, next.endsWith('/switch') || next.endsWith('/shipments'))
  }
  const wasSwitching = useRef(false)
  useEffect(() => {
    if (wasSwitching.current && !isSwitching) requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.warehouse-switch')?.focus())
    wasSwitching.current = isSwitching
    document.title = `${selectedShelf ? `Shelf ${selectedShelf}` : isShipments ? 'Shipments on road' : isSwitching ? 'Switch warehouse' : 'Inventory'} \u00b7 CoreTech`
  }, [isSwitching, isShipments, selectedShelf])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey) document.documentElement.dataset.focusMode = 'keyboard' }
    const onPointerDown = () => { delete document.documentElement.dataset.focusMode }
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => { document.removeEventListener('keydown', onKeyDown, true); document.removeEventListener('pointerdown', onPointerDown, true); delete document.documentElement.dataset.focusMode }
  }, [])
  const [period, setPeriod] = useState<Period>('30 days')
  const [customRange, setCustomRange] = useState<DateRange | null>(null)
  const [notice,setNotice] = useState('')
  const [deliveries, setDeliveries] = useState(readStockDeliveries)
  const [stockProduct, setStockProduct] = useState<StockProduct | null>(null)
  useEffect(() => {
    const syncInventory = () => setDeliveries(readStockDeliveries())
    window.addEventListener('storage', syncInventory)
    return () => window.removeEventListener('storage', syncInventory)
  }, [])
  useLayoutEffect(() => { setStockProduct(null) }, [activePath])
  const closeSwitcher = useCallback(() => { const next = dashboardPath(currentWarehouse.id); transitionWarehouse(() => { if (onNavigate) onNavigate(next); else setLocalPath(next) }, false) }, [currentWarehouse.id, onNavigate])
  const closeShipments = useCallback(() => { const next = dashboardPath(currentWarehouse.id); transitionWarehouse(() => { if(onNavigate) onNavigate(next); else setLocalPath(next) }, false); requestAnimationFrame(() => { const opener = shipmentOpener.current; if(opener?.isConnected) opener.focus(); else document.querySelector<HTMLButtonElement>('.shipments-section .accent-action')?.focus() }) }, [currentWarehouse.id,onNavigate])
  const [searchTarget, setSearchTarget] = useState<(SiteSearchResult & { revision: number }) | null>(null)
  const openSearchResult = (result: SiteSearchResult) => {
    setIsDrawerOpen(false)
    const select = () => { setCustomRange(null); setSearchTarget({ ...result, revision: Date.now() }) }
    if (result.path === activePath) select()
    else navigate(result.path, select)
  }
  useLayoutEffect(() => {
    if (!searchTarget || activePath !== searchTarget.path) return
    const frame = requestAnimationFrame(() => {
      const selector = searchTarget.section === 'products' ? '.products-section input' : searchTarget.section === 'movements' ? '.activity-column h2' : searchTarget.section === 'shelves' ? '.warehouse-overview h2' : 'main h1, main h2, main h3'
      const target = document.querySelector<HTMLElement>(selector)
      if (target) { if (!target.matches('input, button, a')) target.tabIndex = -1; target.scrollIntoView?.({ block: 'start' }); target.focus({ preventScroll: true }) }
    })
    return () => cancelAnimationFrame(frame)
  }, [activePath, searchTarget])
  const hasSampleData = !customRange
  return <div className={`app-shell${isWorkspace ? ' warehouse-switch-shell' : ' dashboard-shell'}`}><Sidebar layout={layout} isDrawerOpen={isDrawerOpen} onDrawerChange={setIsDrawerOpen} onSearchNavigate={openSearchResult} selectedShelf={selectedShelf} onViewShelf={openShelf} deliveries={deliveries} selectedWarehouse={warehouse} isSwitching={isSwitching} isShipments={isShipments} onOpenShipments={openShipments} onOpenDashboard={() => navigate(dashboardPath(currentWarehouse.id))} onOpenWarehouse={() => navigate(switchPath(currentWarehouse.id))} /><main aria-label="Workspace">{isWorkspace && layout === 'mobile' && <TopNavigation warehouse={warehouse} page={isShipments ? 'Shipments' : 'Warehouses'} onOpenMenu={() => setIsDrawerOpen(true)} />}{isShipments ? <ShipmentsOnRoad key={searchTarget?.shipmentId} initialShipmentId={searchTarget?.shipmentId} onClose={closeShipments}/> : isSwitching ? <SwitchWarehouse key={currentWarehouse.id} selected={warehouse} onClose={closeSwitcher} onSelect={name => navigate(dashboardPath(warehouseCatalog.find(w => w.name === name)!.id), () => { setCustomRange(null); setNotice(name) })} /> : <><TopNavigation onOpenMenu={layout === 'mobile' ? () => setIsDrawerOpen(true) : undefined} warehouse={warehouse} shelf={selectedShelf} /><div className={`main-content dashboard-content${selectedShelf ? ' shelf-detail-content' : ''}`}>{selectedShelf ? <><ShelfSection isDetail shelf={selectedShelf} warehouse={warehouse} deliveries={deliveries} onBack={closeShelf} onShelf={openShelf} onAddStock={setStockProduct} /><InventoryActivity key={`activity-${warehouse}-${selectedShelf}`} shelf={selectedShelf} period="30 days" warehouse={warehouse} deliveries={deliveries} /><ProductsSection key={`products-${warehouse}-${selectedShelf}-${searchTarget?.revision ?? 0}`} initialQuery={searchTarget?.path === activePath ? searchTarget.productSku : undefined} shelf={selectedShelf} period={period} warehouse={warehouse} deliveries={deliveries} onAddStock={setStockProduct} /></> : <>{notice && <StockCallout tone="success" title={`Switched to ${notice}`} action="Dismiss" onAction={()=>setNotice('')}>Dashboard data now reflects this warehouse.</StockCallout>}<OverviewTabsDefault period={period} onSelect={setPeriod} warehouse={warehouse} customRange={customRange} onCustomRange={setCustomRange} />{hasSampleData ? <><OverviewCards period={period} warehouse={warehouse} deliveries={deliveries} /><WarehouseOverview onViewShelf={openShelf} warehouse={warehouse} deliveries={deliveries} onAddStock={setStockProduct} /><InventoryActivity onOpenShipments={openShipments} period={period} warehouse={warehouse} deliveries={deliveries} /><ProductsSection key={`products-${searchTarget?.revision ?? 0}`} initialQuery={searchTarget?.path === activePath ? searchTarget.productSku : undefined} period={period} warehouse={warehouse} deliveries={deliveries} onAddStock={setStockProduct} /></> : <div className="selection-data-empty" role="status">No demo data is available for this selection.</div>}</>}</div></>}</main>
    {stockProduct && <AddStockPanel key={`${stockProduct.sku}-${stockProduct.defaultBin}`} product={stockProduct} warehouse={warehouse} deliveries={deliveries} onInventoryChange={setDeliveries} onClose={() => setStockProduct(null)} />}
  </div>
}
