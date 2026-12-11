import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { SiteSearchResult } from './siteSearch'
import type { Period } from './dashboardPeriod'
import { useDashboardLayout } from './useDashboardLayout'
import { Sidebar } from './Sidebar'
import { TopNavigation } from './TopNavigation'
import { OverviewTabsDefault } from './OverviewTabsDefault'
import { OverviewCards } from './OverviewCards'
import { ShelfSection } from './ShelfSection'
import './ShelfDetail.css'
import { WarehouseOverview } from './WarehouseOverview'
import { InventoryActivity } from './InventoryActivity'
import { isDemoControl } from './demoInteraction'
import { InventoryLoading } from './InventoryLoading'
import { DemoVisibilityContext, useDemoScenario } from './demoScenarios'
import { ProductsSection } from './ProductsSection'
import { AddStockPanel } from './AddStockPanel'
import { readStockDeliveries, type MovementType, type StockProduct } from './stockInventory'
import { BinDetail } from './BinDetail'
import { NewMovement } from './NewMovement'
import { MovementLog } from './MovementLog'
import { MovementReceiptDialog } from './MovementReceiptDialog'
import { ProductEditor, type ProductEditorMode } from './ProductEditor'
import type { ProductAction } from './ProductActions'
import type { InventoryProduct } from './inventoryCatalog'
import type { MovementReceiptData } from './inventoryHistory'
import { StockCallout } from './StockCallout'
import { ShipmentsOnRoad } from './ShipmentsOnRoad'
import { SwitchWarehouse } from './SwitchWarehouse'
import { warehouseCatalog, warehouseById, dashboardPath, switchPath } from './warehouseCatalog'
type WorkspaceOverlay =
  | { type: 'movement'; sku?: string; bin?: string; direction?: MovementType }
  | { type: 'movementReceipt'; receipt: MovementReceiptData }
  | { type: 'bin'; bin: string }
  | { type: 'log'; bin?: string }
  | { type: 'product'; mode: ProductEditorMode; product?: InventoryProduct }

let activeTransition: ViewTransition | undefined
let transitionVersion = 0

export function cancelWarehouseTransition() {
  transitionVersion += 1
  activeTransition?.skipTransition()
  activeTransition = undefined
  delete document.documentElement.dataset.warehouseTransition
}

function transitionWarehouse(update: () => void, isEntering: boolean, isDesktop: boolean) {
  cancelWarehouseTransition()
  // Let the desktop sidebar and workspace resize together in the live layout.
  if (isDesktop || !document.startViewTransition || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { update(); return }
  const version = transitionVersion
  document.documentElement.dataset.warehouseTransition = isEntering ? 'enter' : 'exit'
  const transition = document.startViewTransition(() => { if (version === transitionVersion) flushSync(update) })
  activeTransition = transition
  void transition.finished.catch(() => {}).finally(() => {
    if (activeTransition === transition) { activeTransition = undefined; delete document.documentElement.dataset.warehouseTransition }
  })
}
export function App({ path = '/dashboard', onNavigate, isPageLoading = false }: { path?: string; onNavigate?: (path: string) => void; isPageLoading?: boolean }) {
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
    if (isPageLoading) return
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
  }, [isPageLoading, selectedShelf, onNavigate])
  const isSwitching = activePath.endsWith('/switch')
  const isShipments = activePath.endsWith('/shipments') || activePath === '/shipments-on-road'
  const isWorkspace = isSwitching || isShipments
  const workspaceId = useId()
  const [dashboardLoadingDemo] = useDemoScenario('Inventory page', !isWorkspace && !selectedShelf ? 'Loading inventory' : '', { targetId: workspaceId })
  const [shelfLoadingDemo] = useDemoScenario('Shelf page', selectedShelf ? 'Loading inventory' : '', { targetId: workspaceId })
  const [warehouseLoadingDemo] = useDemoScenario('Warehouse switcher', isSwitching ? 'Loading warehouse picker' : '', { targetId: workspaceId })
  const [shipmentsLoadingDemo] = useDemoScenario('Shipments page', isShipments ? 'Loading shipments' : '', { targetId: workspaceId })
  const loadingDemo = dashboardLoadingDemo ?? shelfLoadingDemo ?? warehouseLoadingDemo ?? shipmentsLoadingDemo
  const isInventoryLoading = isPageLoading || Boolean(loadingDemo)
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
    } else transitionWarehouse(commit, next.endsWith('/switch') || next.endsWith('/shipments'), layout === 'desktop')
  }
  const wasSwitching = useRef(false)
  useEffect(() => {
    if (!isPageLoading) {
      if (wasSwitching.current && !isSwitching) requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.warehouse-switch')?.focus({ preventScroll: true }))
      wasSwitching.current = isSwitching
    }
    document.title = `${selectedShelf ? `Shelf ${selectedShelf}` : isShipments ? 'Shipments on road' : isSwitching ? 'Switch warehouse' : 'Inventory'} \u00b7 CoreTech`
  }, [isPageLoading, isSwitching, isShipments, selectedShelf])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey) document.documentElement.dataset.focusMode = 'keyboard' }
    const onPointerDown = (event: PointerEvent) => { if (!isDemoControl(event.target)) delete document.documentElement.dataset.focusMode }
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => { document.removeEventListener('keydown', onKeyDown, true); document.removeEventListener('pointerdown', onPointerDown, true); delete document.documentElement.dataset.focusMode }
  }, [])
  const [period, setPeriod] = useState<Period>('30 days')
  const [notice,setNotice] = useState('')
  const [deliveries, setDeliveries] = useState(readStockDeliveries)
  const [stockProduct, setStockProduct] = useState<StockProduct | null>(null)
  const [overlay, setOverlay] = useState<WorkspaceOverlay | null>(null)
  const closeOverlay = () => setOverlay(null)
  const refreshInventory = () => setDeliveries(readStockDeliveries())
  const openMovementDetails = (receipt: MovementReceiptData) => setOverlay({ type: 'movementReceipt', receipt })
  const openLog = () => setOverlay({ type: 'log' })
  const addProduct = () => setOverlay({ type: 'product', mode: 'add' })
  const openStock = (product: StockProduct) => { closeOverlay(); setStockProduct(product) }
  const openTransfer = (product: StockProduct) => setOverlay({ type: 'movement', sku: product.stockId ?? product.sku, bin: product.defaultBin, direction: 'transfer' })
  const handleProductAction = (action: ProductAction, product: InventoryProduct) => {
    if (action === 'stock') openStock(product)
    else if (action === 'move') openTransfer(product)
    else setOverlay({ type: 'product', mode: action, product })
  }
  useEffect(() => {
    const syncInventory = () => setDeliveries(readStockDeliveries())
    window.addEventListener('storage', syncInventory)
    return () => window.removeEventListener('storage', syncInventory)
  }, [])
  useLayoutEffect(() => { setStockProduct(null); setOverlay(null) }, [activePath])
  const closeSwitcher = useCallback(() => { const next = dashboardPath(currentWarehouse.id); transitionWarehouse(() => { if (onNavigate) onNavigate(next); else setLocalPath(next) }, false, layout === 'desktop') }, [currentWarehouse.id, layout, onNavigate])
  const closeShipments = useCallback(() => {
    const next = dashboardPath(currentWarehouse.id)
    transitionWarehouse(() => {
      if (onNavigate) onNavigate(next)
      else setLocalPath(next)
      requestAnimationFrame(() => {
        const opener = shipmentOpener.current
        const target = opener?.isConnected ? opener : document.querySelector<HTMLButtonElement>('.shipments-section .accent-action')
        target?.focus({ preventScroll: true })
      })
    }, false, layout === 'desktop')
  }, [currentWarehouse.id, layout, onNavigate])
  const [searchTarget, setSearchTarget] = useState<(SiteSearchResult & { revision: number }) | null>(null)
  const openSearchResult = (result: SiteSearchResult) => {
    setIsDrawerOpen(false)
    const select = () => setSearchTarget({ ...result, revision: Date.now() })
    if (result.path === activePath) select()
    else navigate(result.path, select)
  }
  useLayoutEffect(() => {
    if (isPageLoading || !searchTarget || activePath !== searchTarget.path) return
    const frame = requestAnimationFrame(() => {
      const selector = searchTarget.section === 'products' ? '.products-section input' : searchTarget.section === 'movements' ? '.activity-column h2' : searchTarget.section === 'shelves' ? '.warehouse-overview h2' : 'main h1, main h2, main h3'
      const target = document.querySelector<HTMLElement>(selector)
      if (target) { if (!target.matches('input, button, a')) target.tabIndex = -1; target.scrollIntoView?.({ block: 'start' }); target.focus({ preventScroll: true }) }
    })
    return () => cancelAnimationFrame(frame)
  }, [activePath, isPageLoading, searchTarget])
  const breadcrumbNavigation = layout === 'desktop' ? {
    switchHref: switchPath(currentWarehouse.id),
    dashboardHref: dashboardPath(currentWarehouse.id),
    onNavigate: navigate,
  } : undefined
  return <div className={`app-shell${isWorkspace ? ' warehouse-switch-shell' : ' dashboard-shell'}`}><Sidebar layout={layout} isDrawerOpen={isDrawerOpen} onDrawerChange={setIsDrawerOpen} onSearchNavigate={openSearchResult} selectedShelf={selectedShelf} onViewShelf={openShelf} deliveries={deliveries} selectedWarehouse={warehouse} isSwitching={isSwitching} isShipments={isShipments} onOpenShipments={openShipments} onOpenDashboard={() => navigate(dashboardPath(currentWarehouse.id))} onOpenWarehouse={() => navigate(switchPath(currentWarehouse.id))} /><main id={workspaceId} aria-label="Workspace">{isWorkspace && layout === 'mobile' && <TopNavigation warehouse={warehouse} page={isShipments ? 'Shipments' : 'Warehouses'} onOpenMenu={() => setIsDrawerOpen(true)} />}{isWorkspace && isInventoryLoading ? <InventoryLoading variant={isShipments ? 'shipments' : 'warehouse-picker'} /> : isShipments ? <ShipmentsOnRoad key={searchTarget?.shipmentId} initialShipmentId={searchTarget?.shipmentId} onClose={closeShipments}/> : isSwitching ? <SwitchWarehouse key={currentWarehouse.id} selected={warehouse} onClose={closeSwitcher} onSelect={name => navigate(dashboardPath(warehouseCatalog.find(w => w.name === name)!.id), () => setNotice(name))} /> : <><TopNavigation breadcrumbNavigation={breadcrumbNavigation} onOpenMenu={layout === 'mobile' ? () => setIsDrawerOpen(true) : undefined} warehouse={warehouse} shelf={selectedShelf} onNewMovement={() => setOverlay({ type: 'movement' })} />{isInventoryLoading && <div className="main-content dashboard-content">{selectedShelf ? <InventoryLoading variant="shelf" shelf={selectedShelf} /> : <InventoryLoading variant="dashboard" warehouse={warehouse} />}</div>}{!isPageLoading && <DemoVisibilityContext.Provider value={!loadingDemo}><div hidden={Boolean(loadingDemo)} className={`main-content dashboard-content inventory-page-content${selectedShelf ? ' shelf-detail-content' : ''}`}>{selectedShelf ? <><ShelfSection isDetail shelf={selectedShelf} warehouse={warehouse} deliveries={deliveries} onBack={closeShelf} onShelf={openShelf} onAddStock={setStockProduct} onOpenBin={bin => setOverlay({ type: 'bin', bin })} /><InventoryActivity key={`activity-${warehouse}-${selectedShelf}`} shelf={selectedShelf} period="30 days" warehouse={warehouse} deliveries={deliveries} onViewLog={openLog} onOpenMovement={openMovementDetails} /><ProductsSection key={`products-${warehouse}-${selectedShelf}-${searchTarget?.revision ?? 0}`} initialQuery={searchTarget?.path === activePath ? searchTarget.productSku : undefined} shelf={selectedShelf} period={period} warehouse={warehouse} deliveries={deliveries} onAddStock={setStockProduct} onAddProduct={addProduct} onProductAction={handleProductAction} /></> : <>{notice && <StockCallout tone="success" title={`Switched to ${notice}`} action="Dismiss" onAction={()=>setNotice('')}>Dashboard data now reflects this warehouse.</StockCallout>}
      <OverviewTabsDefault period={period} onSelect={setPeriod} warehouse={warehouse} deliveries={deliveries} onSync={refreshInventory} />
      <OverviewCards period={period} warehouse={warehouse} deliveries={deliveries} />
      <WarehouseOverview onViewShelf={openShelf} warehouse={warehouse} deliveries={deliveries} onAddStock={setStockProduct} />
      <InventoryActivity onOpenShipments={openShipments} period={period} warehouse={warehouse} deliveries={deliveries} onViewLog={openLog} onOpenMovement={openMovementDetails} />
      <ProductsSection key={`products-${searchTarget?.revision ?? 0}`} initialQuery={searchTarget?.path === activePath ? searchTarget.productSku : undefined} period={period} warehouse={warehouse} deliveries={deliveries} onAddStock={setStockProduct} onAddProduct={addProduct} onProductAction={handleProductAction} /></>}</div></DemoVisibilityContext.Provider>}</>}</main>
    {overlay?.type === 'movement' && <NewMovement warehouse={warehouse} deliveries={deliveries} initialSku={overlay.sku} initialBin={overlay.bin} initialType={overlay.direction} onInventoryChange={setDeliveries} onClose={closeOverlay} />}
    {overlay?.type === 'movementReceipt' && <MovementReceiptDialog receipt={overlay.receipt} onClose={closeOverlay} />}
    {overlay?.type === 'bin' && <BinDetail warehouse={warehouse} deliveries={deliveries} binId={overlay.bin} onAddStock={openStock} onMove={openTransfer} onInventoryChange={refreshInventory} onLog={() => setOverlay({ type: 'log', bin: overlay.bin })} onClose={closeOverlay} />}
    {overlay?.type === 'log' && <MovementLog warehouse={warehouse} deliveries={deliveries} shelf={selectedShelf} bin={overlay.bin} period={selectedShelf ? '30 days' : period} onClose={closeOverlay} />}
    {overlay?.type === 'product' && <ProductEditor warehouse={warehouse} shelf={selectedShelf} deliveries={deliveries} product={overlay.product} mode={overlay.mode} onSaved={refreshInventory} onAddStock={openStock} onClose={closeOverlay} />}
    {stockProduct && <AddStockPanel key={`${stockProduct.sku}-${stockProduct.defaultBin}`} product={stockProduct} warehouse={warehouse} deliveries={deliveries} onInventoryChange={setDeliveries} onClose={() => setStockProduct(null)} />}
  </div>
}
