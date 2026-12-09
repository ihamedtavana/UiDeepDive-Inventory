import { useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { DemoContext, DemoLayerContext, type DemoScenarioGroup } from './demoScenarios'
import { useAnchoredPopover } from './useAnchoredPopover'
import chevron from '../assets/iconChevronDown.svg'
import minus from '../assets/export-selection-minus.svg'
import './DemoControls.css'

export function DemoControls() {
  const registry = useContext(DemoContext)
  const scope = useContext(DemoLayerContext)
  const [isOpen, setIsOpen] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [highlightedGroupId, setHighlightedGroupId] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const guide = useRef<HTMLDivElement>(null)
  const id = useId()
  const titleId = `${id}-title`
  const scopeGroups = registry?.groups.filter(group => group.scope === scope) ?? []
  const groups = scopeGroups.filter(group => group.isVisible)
  const isVisible = groups.length > 0
  const activeCount = scopeGroups.filter(group => registry?.selections.has(group.id)).length
  const activeLabel = `${activeCount} ${activeCount === 1 ? 'preview' : 'previews'} active`
  const target = groups.find(group => group.id === highlightedGroupId) ?? groups.find(group => group.isPanel) ??
    (scope !== 'page' || groups.length === 1 ? groups[0] : undefined)
  const highlightedId = isOpen && registry?.isGuideEnabled ? target?.targetId : undefined
  useAnchoredPopover(isOpen && isVisible, trigger, panel, 'end', 'sm', scope !== 'page', layer)

  const minimize = useCallback(() => {
    if (panel.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true })
    setIsOpen(false)
  }, [])

  useLayoutEffect(() => {
    const element = highlightedId ? document.getElementById(highlightedId) : null
    const outline = guide.current
    if (!element || !outline) return

    let frame = 0
    const position = () => {
      const { left, top, width, height } = element.getBoundingClientRect()
      Object.assign(outline.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: getComputedStyle(element).borderRadius,
        visibility: width && height ? 'visible' : 'hidden',
      })
    }
    const schedulePosition = () => {
      if (frame) return
      frame = requestAnimationFrame(() => { frame = 0; position() })
    }

    position()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedulePosition) : undefined
    observer?.observe(element)
    window.addEventListener('resize', schedulePosition)
    window.addEventListener('scroll', schedulePosition, true)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', schedulePosition)
      window.removeEventListener('scroll', schedulePosition, true)
      cancelAnimationFrame(frame)
    }
  }, [highlightedId, registry?.selections])

  useEffect(() => {
    if (!isOpen) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setIsOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopImmediatePropagation()
      minimize()
    }
    document.addEventListener('pointerdown', dismiss)
    window.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('keydown', escape, true)
    }
  }, [isOpen, minimize])

  useEffect(() => { if (!isVisible) setIsOpen(false) }, [isVisible])

  if (!registry || !isVisible) return null

  const sections = scope === 'page'
    ? [
        { heading: 'Open panels', groups: groups.filter(group => group.isPanel) },
        { heading: 'Page sections', groups: groups.filter(group => !group.isPanel) },
      ]
    : [{ heading: '', groups: [...groups].sort((a, b) => Number(a.isPanel) - Number(b.isPanel)) }]

  function toggleGroup(group: DemoScenarioGroup) {
    if (expandedId === group.id) {
      setExpandedId(null)
      setHighlightedGroupId(null)
      return
    }
    setExpandedId(group.id)
    setHighlightedGroupId(group.id)
    // Scrolling the page can dismiss existing app popovers. Let them stay open.
    if (document.querySelector('dialog[open], .search-suggestions, .product-action-menu')) return
    if (typeof HTMLElement.prototype.showPopover === 'function' && document.querySelector('[popover]:popover-open:not(.demo-controls-layer)')) return
    const element = group.targetId ? document.getElementById(group.targetId) : null
    element?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }

  return <div ref={root} className="demo-controls" data-demo-controls="" data-floating={scope === 'page' || undefined}
    onMouseDown={event => { if (event.button === 0) event.preventDefault() }}>
    <Button ref={trigger} size="small" aria-label="Demo states" aria-description={activeCount ? activeLabel : undefined}
      aria-expanded={isOpen} aria-controls={isOpen ? id : undefined}
      onClick={() => setIsOpen(open => !open)}>Demo states{activeCount > 0 && <Badge tone="brand">{activeCount}</Badge>}</Button>
    {isOpen && <div ref={layer} popover="manual" className="demo-controls-layer">
      {highlightedId && <div ref={guide} className="demo-section-guide" data-demo-highlight={highlightedId} aria-hidden="true" />}
      <div id={id} ref={panel} className="demo-controls-panel" data-anchored-popover="" role="region" aria-labelledby={titleId}>
        <header className="demo-controls-header">
          <h2 id={titleId}>Demo states</h2>
          <Button size="small" appearance="ghost" leadingIcon={minus} onClick={minimize}>Minimize</Button>
        </header>
        <div className="demo-controls-list">
          {sections.filter(section => section.groups.length).map(({ heading, groups: items }) => <div className="demo-controls-section" key={heading}>
            {heading && <h2>{heading}</h2>}
            {items.map(group => {
              const selected = registry.selections.get(group.id)
              const renderOption = (scenario?: string) => <Button
                className="demo-controls-option" size="small" appearance="ghost" key={scenario ?? 'normal'}
                aria-pressed={selected === scenario}
                onClick={() => {
                  setHighlightedGroupId(group.id)
                  if (scenario) registry.select(group.id, scenario)
                  else registry.reset([group.id])
                }}>
                <span>{scenario ?? 'Default'}</span><span className="demo-scenario-check" aria-hidden="true">✓</span>
              </Button>
              const options = <div className="demo-controls-options">
                {renderOption()}
                {group.scenarios.split('|').map(scenario => scenario.startsWith('@')
                  ? <h3 key={scenario}>{scenario.slice(1)}</h3> : renderOption(scenario))}
              </div>
              if (scope === 'page' && !group.isPanel && (groups.length > 1 || expandedId === group.id)) return <details key={group.id} open={expandedId === group.id}>
                <summary onClick={event => { event.preventDefault(); toggleGroup(group) }}>
                  <span className="demo-group-title">{group.title}{selected && <small>{selected}</small>}</span>
                  <img className="demo-group-chevron" src={chevron} alt="" />
                </summary>
                <div role="group" aria-label={group.title}>{options}</div>
              </details>
              return <fieldset key={group.id} onFocus={() => setHighlightedGroupId(group.id)} onPointerEnter={() => setHighlightedGroupId(group.id)}>
                <legend>{group.title}</legend>{options}
              </fieldset>
            })}
          </div>)}
        </div>
        <div className="demo-controls-footer">
          <Button size="small" appearance="ghost" className="demo-guide-switch" role="switch"
            aria-checked={registry.isGuideEnabled} onClick={() => registry.setIsGuideEnabled(!registry.isGuideEnabled)}>
            Section guide <span aria-hidden="true"><Badge tone={registry.isGuideEnabled ? 'brand' : 'neutral'}>{registry.isGuideEnabled ? 'On' : 'Off'}</Badge></span>
          </Button>
          <div className="demo-controls-actions">
            <span role="status">{activeLabel}</span>
            <Button size="small" disabled={!activeCount} onClick={event => {
              if (document.activeElement === event.currentTarget) trigger.current?.focus({ preventScroll: true })
              registry.reset(scopeGroups.map(group => group.id))
            }}>Reset all</Button>
          </div>
        </div>
      </div>
    </div>}
  </div>
}
