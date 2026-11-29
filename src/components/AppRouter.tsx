import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { App, cancelWarehouseTransition } from './App'
import { SHELF_CATALOG } from './inventoryCatalog'
import { warehouseById } from './warehouseCatalog'
import { AuthExperience, authPaths } from './AuthExperience'
export function AppRouter() {
  const positions = useRef(new Map<string, number>())
  const lastPositions = useRef(new Map<string, number>())
  const [location, setLocation] = useState(() => ({ path: window.location.pathname.replace(/\/$/, '') || '/', key: window.history.state?.coretechEntry ?? crypto.randomUUID(), isPop: false }))
  const current = useRef(location)
  const path = location.path
  const scrollKey = (value: string) => value === '/' || value === '/dashboard' ? '/warehouses/nyc/dashboard' : value
  const rememberScroll = useCallback(() => {
    positions.current.set(current.current.key, window.scrollY)
    lastPositions.current.set(scrollKey(current.current.path), window.scrollY)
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
    const y = location.isPop ? positions.current.get(location.key) ?? 0 : location.path.endsWith('/dashboard') ? lastPositions.current.get(scrollKey(location.path)) ?? 0 : 0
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
    const pointer = () => { delete document.documentElement.dataset.focusMode }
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
  if ((/^\/warehouses\/[^/]+\/shelves\/[^/]+$/.test(path) && warehouseById(path.split('/')[2]) && SHELF_CATALOG.some(shelf => shelf.code === path.split('/')[4])) || path === '/' || path === '/dashboard' || path === '/switch-warehouse' || path === '/shipments-on-road' || (/^\/warehouses\/[^/]+\/(dashboard|switch|shipments)$/.test(path) && warehouseById(path.split('/')[2]))) return <App path={path === '/switch-warehouse' ? '/warehouses/nyc/switch' : path} onNavigate={navigate} />
  if (authPaths.includes(path)) return <AuthExperience path={path} onNavigate={navigate} />
  return <main className="auth-page"><div><h1>Page not found</h1><a href="/login">Go to Sign In</a></div></main>
}
