import { useSyncExternalStore } from 'react'

function subscribe(notify: () => void) {
  window.addEventListener('resize', notify)
  return () => window.removeEventListener('resize', notify)
}

function getLayout() {
  if (window.innerWidth < 640) return 'mobile'
  if (window.innerWidth < 1024) return 'tablet'
  return 'desktop'
}

export function useDashboardLayout() {
  return useSyncExternalStore(subscribe, getLayout)
}

function isCompactMap() {
  return window.innerWidth < 1200
}

export function useCompactMapLayout() {
  return useSyncExternalStore(subscribe, isCompactMap)
}
