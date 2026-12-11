import searchIcon from '../assets/imgSearchMd.svg'
import { FocusRing } from './FocusRing'
import { Badge } from './Badge'
import { DropdownMenuBase } from './DropdownMenuBase'
import { DropdownOption } from './DropdownOption'
import { isDemoControl } from './demoInteraction'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { scrollPopoverItemIntoView } from './useAnchoredPopover'
import { createPortal } from 'react-dom'
import { useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type RefObject } from 'react'
import './Search.css'

type Suggestion = { value: string; label: string; description: string }
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & { icon?: string; hasShortcut?: boolean; isInline?: boolean; isCollapsed?: boolean; isSelected?: boolean; onExpand?: () => void; inputRef?: RefObject<HTMLInputElement | null>; suggestions?: Suggestion[]; onSelectSuggestion?: (value: string) => void }
export function Search({ icon = searchIcon, hasShortcut = false, isInline = false, isCollapsed = false, isSelected = false, onExpand, inputRef, suggestions: providedSuggestions, onSelectSuggestion, ...inputProps }: Props) {
  const [isPointerFocus, setIsPointerFocus] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [position, setPosition] = useState({ left: 0, top: 0 })
  const root = useRef<HTMLLabelElement>(null), popup = useRef<HTMLDivElement>(null)
  const id = useId()
  const fieldId = `${id}-field`
  const isVisible = providedSuggestions !== undefined && isOpen && !isCollapsed && Boolean(String(inputProps.value ?? '').trim())
  const [demo] = useDemoScenario('Search results', 'No results', { isPanel: true, isVisible, targetId: id })
  const [fieldDemo] = useDemoScenario(inputProps['aria-label'] ?? 'Search SKU or bin', 'Field hover', {
    isVisible: !isCollapsed && !inputProps.disabled, targetId: fieldId,
  })
  const suggestions = demo ? [] : providedSuggestions
  const activeIndex = Math.min(active, Math.max(0, (suggestions?.length ?? 0) - 1))
  useLayoutEffect(() => {
    if (isInline || !isVisible || !root.current) return
    const rect = root.current.getBoundingClientRect()
    setPosition({ left: rect.left, top: rect.bottom })
  }, [isInline, isVisible, inputProps.value])
  useEffect(() => {
    if (!isVisible) return
    const dismiss = (event: PointerEvent) => { if (!isDemoControl(event.target) && event.target instanceof Node && !root.current?.contains(event.target) && !popup.current?.contains(event.target)) setIsOpen(false) }
    const close = () => setIsOpen(false)
    const scroll = (event: Event) => { if (isDemoControl(event.target) || (event.target instanceof Node && popup.current?.contains(event.target))) return; close() }
    document.addEventListener('pointerdown', dismiss)
    if (isInline) return () => document.removeEventListener('pointerdown', dismiss)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', scroll, true)
    return () => { document.removeEventListener('pointerdown', dismiss); window.removeEventListener('resize', close); window.removeEventListener('scroll', scroll, true) }
  }, [isInline, isVisible])
  useEffect(() => {
    if (!isVisible) return
    const option = document.getElementById(`${id}-option-${activeIndex}`)
    const list = option?.closest<HTMLElement>('.dropdown-menu-base')
    if (option && list) scrollPopoverItemIntoView(option, list)
  }, [activeIndex, isVisible, id, inputProps.value])
  const select = (value: string) => { setIsOpen(false); onSelectSuggestion?.(value) }
  if (isCollapsed) return <button className="search search--collapsed" type="button" aria-label={inputProps['aria-label'] ?? 'Search SKU or bin'} onClick={onExpand}><img className="icon" src={icon} alt="" /><FocusRing /></button>
  const results = isVisible && <div id={id} ref={popup} className="search-suggestions" style={isInline ? undefined : position}>
    <div className="search-suggestions-heading">Search results</div>
    <DropdownMenuBase id={`${id}-menu`} label="Search suggestions">{suggestions?.map((suggestion, index) => <DropdownOption key={suggestion.value} id={`${id}-option-${index}`} isSelected={index === activeIndex} hasSelectionIndicator={false} state={index === activeIndex ? 'Hover' : 'Default'} onPointerMove={() => setActive(index)} onPointerDown={event => event.preventDefault()} onClick={() => select(suggestion.value)} label={<span className="search-suggestion-label"><strong>{suggestion.label}</strong><span>{suggestion.description}</span></span>} />)}</DropdownMenuBase>
    {suggestions?.length ? <div className="search-suggestions-footer" role="status">↑ ↓ to navigate · Enter to open · Esc to close</div>
      : <div className="empty-state-region"><EmptyState size="compact" icon="search" title="No results found" description="Try a page, product, SKU or bin." /></div>}
  </div>
  return <><label ref={root} id={fieldId} className={`search${isSelected ? ' is-selected' : ''}${isPointerFocus ? ' is-pointer-focus' : ''}`}
    data-hover-preview={fieldDemo === 'Field hover' || undefined}><img className="icon" src={icon} alt="" /><input aria-label="Search SKU or bin" placeholder="Search SKU, bin…" {...inputProps} ref={inputRef}
    role={suggestions ? 'combobox' : inputProps.role} aria-autocomplete={suggestions ? 'list' : undefined} aria-expanded={suggestions ? isVisible : undefined} aria-controls={isVisible ? `${id}-menu` : inputProps['aria-controls']} aria-activedescendant={isVisible && suggestions?.length ? `${id}-option-${activeIndex}` : undefined}
    onFocus={event => { setIsOpen(true); inputProps.onFocus?.(event) }} onChange={event => { setActive(0); setIsOpen(true); inputProps.onChange?.(event) }}
    onKeyDown={event => {
      if (suggestions && !event.nativeEvent.isComposing) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setIsOpen(true); if (suggestions.length) setActive(isVisible ? (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + suggestions.length) % suggestions.length : event.key === 'ArrowUp' ? suggestions.length - 1 : 0) }
        else if (event.key === 'Enter' && isVisible && suggestions[activeIndex]) { event.preventDefault(); select(suggestions[activeIndex].value) }
        else if (event.key === 'Escape' && isVisible) { event.preventDefault(); event.stopPropagation(); setIsOpen(false) }
        else if (event.key === 'Tab') setIsOpen(false)
      }
      inputProps.onKeyDown?.(event)
    }} onPointerDown={event => { setIsPointerFocus(true); setIsOpen(true); inputProps.onPointerDown?.(event) }} onBlur={event => { if (!isDemoControl(event.relatedTarget)) { setIsPointerFocus(false); setIsOpen(false); inputProps.onBlur?.(event) } }} />{hasShortcut && <Badge>⌘K</Badge>}<FocusRing /></label>
    {results && (isInline ? results : createPortal(results, document.body))}</>
}
