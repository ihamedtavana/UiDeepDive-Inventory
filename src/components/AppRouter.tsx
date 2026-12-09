import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { App, cancelWarehouseTransition } from './App'
import { SHELF_CATALOG } from './inventoryCatalog'
import { dashboardPath, switchPath, warehouseById } from './warehouseCatalog'
import { AuthExperience, authPaths } from './AuthExperience'
import { DemoControls } from './DemoControls'
import { isDemoControl } from './demoInteraction'
const routeKey = (path: string) => {
  if (path === '/' || path === '/dashboard') return dashboardPath('nyc')
  if (path === '/switch-warehouse') return switchPath('nyc')
  if (path === '/shipments-on-road') return '/warehouses/nyc/shipments'
  return path
}

export function AppRouter({ pageLoadDelay = 0 }: { pageLoadDelay?: number } = {}) {
  const positions = useRef(new Map<string, number>())
  const lastPositions = useRef(new Map<string, number>())
  const [location, setLocation] = useState(() => ({ path: window.location.pathname.replace(/\/$/, '') || '/', key: window.history.state?.coretechEntry ?? crypto.randomUUID(), isPop: false }))
  const current = useRef(location)
  const path = location.path
  const [loadedPages, setLoadedPages] = useState<ReadonlySet<string>>(() => new Set())
  const pageKey = routeKey(path)
  const [, , warehouseId, workspace, shelfCode] = pageKey.split('/')
  const isInventoryPage = Boolean(warehouseById(warehouseId)) && (
    (workspace === 'shelves' && SHELF_CATALOG.some(shelf => shelf.code === shelfCode) && pageKey === `/warehouses/${warehouseId}/shelves/${shelfCode}`) ||
    (/^\/warehouses\/[^/]+\/(dashboard|switch|shipments)$/.test(pageKey))
  )
  const isAuthPage = authPaths.includes(path)
  const isPageLoading = pageLoadDelay > 0 && (isInventoryPage || (isAuthPage && path !== '/register/lookup')) && !loadedPages.has(pageKey)
  useEffect(() => {
    if (!isPageLoading) return
    const timer = window.setTimeout(() => {
      setLoadedPages(pages => new Set(pages).add(pageKey))
    }, pageLoadDelay)
    return () => window.clearTimeout(timer)
  }, [isPageLoading, pageKey, pageLoadDelay])
  const rememberScroll = useCallback(() => {
    positions.current.set(current.current.key, window.scrollY)
    lastPositions.current.set(routeKey(current.current.path), window.scrollY)
  }, [])
  const navigate = useCallback((next: string, isReplace = false) => {
    if (window.location.pathname === next) return
    rememberScroll()
    const entry = { path: next, key: crypto.randomUUID(), isPop: false }
    window.history[isReplace ? 'replaceState' : 'pushState']({ ...window.history.state, coretechEntry: entry.key }, '', next)
    setLocation(entry)
  }, [rememberScroll])
  useLayoutEffect(() => {
    current.current = location
    window.history.replaceState({ ...window.history.state, coretechEntry: location.key }, '')
    const y = location.isPop ? positions.current.get(location.key) ?? 0 : location.path.endsWith('/dashboard') ? lastPositions.current.get(routeKey(location.path)) ?? 0 : 0
    window.scrollTo(0, y)
  }, [location])
  useEffect(() => {
    const restoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    const pop = () => {
      cancelWarehouseTransition()
      setLocation({ path: window.location.pathname.replace(/\/$/, '') || '/', key: window.history.state?.coretechEntry ?? crypto.randomUUID(), isPop: true })
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Tab') document.documentElement.dataset.focusMode = 'keyboard' }
    const pointer = (event: PointerEvent) => { if (!isDemoControl(event.target)) delete document.documentElement.dataset.focusMode }
    window.addEventListener('popstate', pop)
    window.addEventListener('scroll', rememberScroll, { passive: true })
    document.addEventListener('keydown', key, true)
    document.addEventListener('pointerdown', pointer, true)
    return () => {
      window.history.scrollRestoration = restoration
      window.removeEventListener('popstate', pop)
      window.removeEventListener('scroll', rememberScroll)
      document.removeEventListener('keydown', key, true)
      document.removeEventListener('pointerdown', pointer, true)
      cancelWarehouseTransition()
    }
  }, [rememberScroll])
  useEffect(() => { if (path === '/signin') navigate('/login', true); if (path === '/signup') navigate('/register', true) }, [path, navigate])
  if (isInventoryPage) return <><App path={path === '/switch-warehouse' ? pageKey : path} onNavigate={navigate} isPageLoading={isPageLoading} /><DemoControls key={path} /></>
  if (isAuthPage) return <><AuthExperience path={path} onNavigate={navigate} isPageLoading={isPageLoading} /><DemoControls key={path} /></>
  return <main className="auth-page"><div><h1>Page not found</h1><a href="/login">Go to Sign In</a></div></main>
}
