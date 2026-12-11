import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { Search } from './Search'
import { SidebarMenuButton } from './SidebarMenuButton'
import { SectionCard } from './SectionCard'
import { PercentageContainer } from './PercentageContainer'
import logo from '../assets/imgFrame2147235759.svg'
import layoutIcon from '../assets/imgLayoutRight.svg'
import grid from '../assets/imgGrid01.svg'
import home from '../assets/imgHome02.svg'
import box from '../assets/imgPackage.svg'
import compass from '../assets/imgCompass03.svg'
import vertical from '../assets/imgSwitchVertical02.svg'
import packageCheck from '../assets/imgPackageCheck.svg'
import chart from '../assets/imgLineChartUp01.svg'
import switchIcon from '../assets/imgSwitchHorizontal02.svg'
import packageSearch from '../assets/imgPackageSearch.svg'
import chevron from '../assets/imgChevronRight.svg'
import settings from '../assets/imgSettings01.svg'
import headphones from '../assets/imgHeadphones02.svg'
import { warehouseCatalog as warehouses } from './warehouseCatalog'
import { productSummary, inventorySummary, type StockDelivery } from './stockInventory'
import { searchSite, type SiteSearchResult } from './siteSearch'
import { useDemoScenario } from './demoScenarios'
import './Sidebar.css'

const menu = [
  { label: 'Overview', icon: grid }, { label: 'Warehouse', icon: home },
  { label: 'Products', icon: box, detail: '96' }, { label: 'Shipments', icon: compass, detail: '4' },
  { label: 'Stock movements', icon: vertical }, { label: 'Suppliers', icon: packageCheck },
  { label: 'Reports & Analytics', icon: chart },
]
const shelves = [
  ['Graphic Cards', 'A1', 'error'], ['Processors', 'A2', 'warning'], ['Motherboards', 'A3', 'error'],
  ['RAM', 'B1', 'warning'], ['Storage', 'B2', 'warning'], ['Power Supplies', 'B3', 'success'],
  ['Cases', 'C1', 'success'], ['Cooling Systems', 'C2', 'error'],
] as const
type SidebarProps = {
  layout?: 'mobile' | 'tablet' | 'desktop'
  isDrawerOpen?: boolean
  onDrawerChange?: (isOpen: boolean) => void
  onSearchNavigate?: (result: SiteSearchResult) => void
  selectedShelf?: string
  onViewShelf?: (shelf: string) => void
  isShipments?: boolean
  onOpenShipments?: () => void
  onOpenDashboard?: () => void
  selectedWarehouse: string
  deliveries: StockDelivery[]
  onOpenWarehouse: () => void
  isSwitching?: boolean
  previewPart?: 'Expanded' | 'Collapsed' | 'Warehouse Card' | 'Main Menu' | 'Shelves'
}

export function Sidebar({
  layout = 'desktop', isDrawerOpen = false, onDrawerChange, selectedWarehouse,
  deliveries, onOpenWarehouse, isSwitching = false, isShipments = false,
  onOpenShipments, onOpenDashboard, selectedShelf, onViewShelf, onSearchNavigate, previewPart,
}: SidebarProps) {
  const summary = previewPart ? { low: 2, out: 1, percentage: 75 } : { ...inventorySummary(deliveries, selectedWarehouse), ...productSummary(deliveries, selectedWarehouse) }
  const [isManuallyCollapsed, setIsCollapsed] = useState(() =>
    previewPart ? previewPart === 'Collapsed' : typeof window.matchMedia === 'function' && window.matchMedia('(min-width: 1024px) and (width < 1200px)').matches,
  )
  useEffect(() => {
    if (previewPart || typeof window.matchMedia !== 'function') return
    const breakpoint = window.matchMedia('(min-width: 1024px) and (width < 1200px)')
    const handleChange = (event: MediaQueryListEvent) => setIsCollapsed(event.matches)
    breakpoint.addEventListener('change', handleChange)
    return () => breakpoint.removeEventListener('change', handleChange)
  }, [previewPart])
  const [isWorkspaceExpanded, setIsWorkspaceExpanded] = useState(false)
  useEffect(() => setIsWorkspaceExpanded(false), [isSwitching, isShipments])
  const isCompact = layout !== 'desktop'
  const isCollapsed = isCompact ? !isDrawerOpen : ((isSwitching || isShipments) && !isWorkspaceExpanded) || isManuallyCollapsed
  const mainMenuId = useId()
  const shipmentsMenuId = useId()
  const canPreviewMenu = !isCompact && !previewPart && !isSwitching && !isShipments && !selectedShelf
  const [menuDemo] = useDemoScenario('Sidebar menu', canPreviewMenu ? 'Products active' : '', { targetId: mainMenuId })
  const [shipmentsMenuDemo] = useDemoScenario('Sidebar Shipments', canPreviewMenu ? 'Hover' : '', { targetId: shipmentsMenuId })
  const activeMenuLabel = menuDemo ? 'Products' : isShipments ? 'Shipments' : isSwitching || selectedShelf ? 'Warehouse' : 'Overview'
  const activeWarehouse = warehouses.find(w => w.name === selectedWarehouse) ?? warehouses[0]
  const searchRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const railToggle = useRef<HTMLButtonElement>(null)
  const shouldFocusSearch = useRef(false)
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !isDrawerOpen || !isCompact) return
    dialog.showModal()
    if (shouldFocusSearch.current) {
      searchRef.current?.focus()
      shouldFocusSearch.current = false
    }
    return () => dialog.close()
  }, [isDrawerOpen, isCompact])
  const closeDrawer = () => {
    onDrawerChange?.(false)
    requestAnimationFrame(() => {
      const opener = document.querySelector<HTMLButtonElement>('.navigation-menu-button') ?? railToggle.current
      opener?.focus({ preventScroll: true })
    })
  }
  const [query, setQuery] = useState('')
  const matches = searchSite(query, selectedWarehouse)
  const openShelf = (code: string) => { setQuery(''); onViewShelf?.(code) }
  const selectSearch = (value: string) => {
    const result = matches.find(item => item.value === value)
    if (!result) return
    setQuery('')
    searchRef.current?.blur()
    onSearchNavigate?.(result)
  }
  const expandSearch = () => {
    if (isCompact && !isDrawerOpen) {
      shouldFocusSearch.current = true
      onDrawerChange?.(true)
      return
    }
    setIsCollapsed(false)
    setIsWorkspaceExpanded(true)
    requestAnimationFrame(() => searchRef.current?.focus())
  }
  useEffect(() => {
    if (previewPart) return
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (document.querySelector('dialog[open]:not(.navigation-drawer)')) return
        event.preventDefault()
        expandSearch()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [isCompact, isDrawerOpen, onDrawerChange, previewPart])
  const warehouseCard = <div className="warehouse-switch-anchor"><section className="warehouse-card" aria-label="Current warehouse">
      <div className="warehouse-card-content"><img className="warehouse-image" src={activeWarehouse.image} alt={`${selectedWarehouse} building`} />
        <div><div className="muted">Warehouse</div><strong>{selectedWarehouse}</strong></div>
        <div className="badges"><Badge>{activeWarehouse.shelves} Shelves</Badge>{(previewPart ? summary.low : activeWarehouse.low) > 0 && <Badge tone="warning">{(previewPart ? summary.low : activeWarehouse.low)} Low</Badge>}{(previewPart ? summary.out : activeWarehouse.out) > 0 && <Badge tone="error">{(previewPart ? summary.out : activeWarehouse.out)} Out</Badge>}</div>
      </div>
      <button type="button" className="warehouse-switch" onClick={onOpenWarehouse}><img className="icon" src={switchIcon} alt="" /><span>Switch Warehouse</span><Badge>{warehouses.length - 1}</Badge></button>
    </section></div>
  const mainMenu = <nav id={canPreviewMenu ? mainMenuId : undefined} aria-label="Main menu" className="menu-section">
    {!isCollapsed && <div className="section-label">Main Menu</div>}
    <div className="menu-list">{menu.map((item, index) => {
      const isShipmentsItem = item.label === 'Shipments'
      return <SidebarMenuButton key={item.label} id={canPreviewMenu && isShipmentsItem ? shipmentsMenuId : undefined}
        icon={item.icon} detail={item.detail} isCollapsed={isCollapsed} isSelected={item.label === activeMenuLabel}
        isHoverPreview={isShipmentsItem && shipmentsMenuDemo === 'Hover'}
        onClick={previewPart ? undefined : index === 3 ? onOpenShipments : index === 0 ? onOpenDashboard : index === 1 ? onOpenWarehouse : undefined}>
        {item.label}
      </SidebarMenuButton>
    })}</div>
  </nav>
  const shelfMenu = <section className="menu-section" aria-label="Shelves" id={previewPart ? undefined : 'sidebar-shelves'}>{!isCollapsed && <div className="section-label">Shelves</div>}<div className="menu-list">{shelves.map(([label, detail, previewStatus]) => { const stock = inventorySummary(deliveries, selectedWarehouse, detail); const minimum = stock.bins.reduce((total, bin) => total + bin.product.minimum, 0); return <SidebarMenuButton key={label} detail={detail} onClick={previewPart ? undefined : () => openShelf(detail)} isSelected={selectedShelf === detail} status={previewPart ? previewStatus : stock.used === 0 ? 'error' : stock.used < minimum ? 'warning' : 'success'} isCollapsed={isCollapsed}>{label}</SidebarMenuButton> })}</div></section>

  if (previewPart === 'Warehouse Card') return warehouseCard
  if (previewPart === 'Main Menu') return mainMenu
  if (previewPart === 'Shelves') return shelfMenu

  const sidebar = <aside className={`sidebar${isCollapsed ? ' is-collapsed' : ''}`} aria-label="Sidebar">
    <div className="sidebar-logo"><div className="brand"><img src={logo} alt="" /><h1 aria-hidden={isCollapsed || undefined}>CoreTech</h1></div><Button appearance="ghost" className="sidebar-toggle" ref={railToggle} aria-label={isDrawerOpen ? 'Close navigation' : isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!isCollapsed} onClick={() => {
      if (isCompact) { if (isDrawerOpen) closeDrawer(); else onDrawerChange?.(true); return }
      setIsCollapsed(!isCollapsed); setIsWorkspaceExpanded(isCollapsed) }}><img className="icon" src={layoutIcon} alt="" /></Button></div>
    <div className="sidebar-disclosure" inert={isCollapsed} aria-hidden={isCollapsed || undefined}><div>{warehouseCard}</div></div>
    <div className="search-section"><div className="divider" /><Search hasShortcut={Boolean(previewPart)} isInline={isCompact} isCollapsed={isCollapsed} onExpand={expandSearch} inputRef={searchRef} aria-label={previewPart ? 'Search SKU or bin' : 'Search site'} placeholder={previewPart ? 'Search SKU, bin…' : 'Search anything…'} value={query} onChange={event => setQuery(event.target.value)} suggestions={matches} onSelectSuggestion={selectSearch} /><div className="divider" /></div>
    {mainMenu}
    <div className="divider" />
    {<>{shelfMenu}
    <div className="divider" />
    <div className="sidebar-disclosure" inert={isCollapsed} aria-hidden={isCollapsed || undefined}><div><SectionCard className="storage-card" aria-label="Warehouse storage">
      <div className="storage-title"><img className="icon" src={packageSearch} alt="" />Warehouse Storage</div>
      <div className="storage-reading"><strong>{summary.percentage}%</strong><span className="muted">Capacity Used</span></div>
      <PercentageContainer percentage={summary.percentage} />
      <Button className="restock-button">{summary.low + summary.out} SKUs need restock<img className="icon" src={chevron} alt="" /></Button>
    </SectionCard>
    <div className="divider" /></div></div></>}
    <div className="menu-list"><SidebarMenuButton icon={settings} isCollapsed={isCollapsed}>Setting</SidebarMenuButton><SidebarMenuButton icon={headphones} isCollapsed={isCollapsed}>Help &amp; Support</SidebarMenuButton></div>
  </aside>
  if (isCompact && (layout === 'mobile' || isDrawerOpen)) {
    return <>
      {layout === 'tablet' && <div className="navigation-rail-space" aria-hidden="true" />}
      <dialog id="navigation-drawer" ref={dialogRef} className="navigation-drawer" aria-label="Navigation"
        onCancel={event => { event.preventDefault(); closeDrawer() }}
        onClick={event => {
          if (event.target === event.currentTarget && event.clientX >= event.currentTarget.getBoundingClientRect().right) closeDrawer()
        }}>
        {sidebar}
      </dialog>
    </>
  }
  return sidebar
}
