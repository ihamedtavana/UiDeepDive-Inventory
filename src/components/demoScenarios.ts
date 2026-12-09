import { createContext, useContext, useId, useLayoutEffect } from 'react'

export type DemoScenarioGroup = {
  id: string
  scope: string
  title: string
  scenarios: string
  isPanel: boolean
  isVisible: boolean
  targetId?: string
}

export type DemoRegistry = {
  groups: DemoScenarioGroup[]
  selections: ReadonlyMap<string, string>
  isGuideEnabled: boolean
  setIsGuideEnabled: (isEnabled: boolean) => void
  select: (id: string, scenario: string) => void
  reset: (ids: readonly string[]) => void
  register: (group: DemoScenarioGroup) => void
  unregister: (id: string) => void
}

export const DemoContext = createContext<DemoRegistry | null>(null)
export const DemoLayerContext = createContext('page')
export const DemoVisibilityContext = createContext(true)

export function useDemoScenario(title: string, scenarios: string, options: {
  isVisible?: boolean
  isPanel?: boolean
  scope?: string
  targetId?: string
} = {}) {
  const id = useId()
  const layer = useContext(DemoLayerContext)
  const isLayerVisible = useContext(DemoVisibilityContext)
  const registry = useContext(DemoContext)
  const register = registry?.register
  const unregister = registry?.unregister
  const { isVisible: isGroupVisible = true, isPanel = false, scope = layer } = options
  const targetId = options.targetId ?? (scope === 'page' ? undefined : `${scope}-demo-target`)
  const isVisible = isGroupVisible && isLayerVisible

  useLayoutEffect(() => {
    if (scenarios) register?.({ id, scope, title, scenarios, isPanel, isVisible, targetId })
    else unregister?.(id)
  }, [register, unregister, id, scope, title, scenarios, isPanel, isVisible, targetId])
  useLayoutEffect(() => () => unregister?.(id), [unregister, id])

  const selected = registry?.selections.get(id)
  const scenario = isVisible && selected && scenarios.split('|').includes(selected) ? selected : undefined
  return [scenario, () => registry?.reset([id])] as const
}
