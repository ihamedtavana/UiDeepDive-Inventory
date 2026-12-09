import { useCallback, useState, type ReactNode } from 'react'
import { DemoContext, type DemoRegistry, type DemoScenarioGroup } from './demoScenarios'
import { useDashboardLayout } from './useDashboardLayout'

export function DemoProvider({ children }: { children: ReactNode }) {
  const isDesktop = useDashboardLayout() === 'desktop'
  const [groups, setGroups] = useState<DemoScenarioGroup[]>([])
  const [selections, setSelections] = useState<DemoRegistry['selections']>(() => new Map())
  const [isGuideEnabled, setIsGuideEnabled] = useState(true)
  const select = useCallback((id: string, scenario: string) => {
    setSelections(current => current.get(id) === scenario ? current : new Map(current).set(id, scenario))
  }, [])
  const reset = useCallback((ids: readonly string[]) => {
    setSelections(current => {
      if (!ids.some(id => current.has(id))) return current
      const next = new Map(current)
      for (const id of ids) next.delete(id)
      return next
    })
  }, [])
  const register = useCallback((group: DemoScenarioGroup) => {
    setGroups(current => current.some(item => item.id === group.id)
      ? current.map(item => item.id === group.id ? group : item)
      : [...current, group])
    setSelections(current => {
      const scenario = current.get(group.id)
      if (!scenario || group.scenarios.split('|').includes(scenario)) return current
      const next = new Map(current)
      next.delete(group.id)
      return next
    })
  }, [])
  const unregister = useCallback((id: string) => {
    setGroups(current => current.some(group => group.id === id) ? current.filter(group => group.id !== id) : current)
    reset([id])
  }, [reset])

  return <DemoContext.Provider value={isDesktop ? { groups, selections, isGuideEnabled, setIsGuideEnabled, select, reset, register, unregister } : null}>
    {children}
  </DemoContext.Provider>
}
