import './Dropdown.css'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { DropdownTrigger } from './DropdownTrigger'
import { DropdownMenuBase } from './DropdownMenuBase'
import { DropdownOption } from './DropdownOption'
import { EmptyState } from './EmptyState'
import type { EmptyStateIcon } from './emptyIllustrations'
import { FocusRing } from './FocusRing'
import { scrollPopoverItemIntoView, useAnchoredPopover } from './useAnchoredPopover'
import searchIcon from '../assets/remaining2_imgSearchMd.svg'
import catalogSearchIcon from '../assets/catalog-option-search.svg'

export type DropdownItem = { value: string; label: string; suffix?: string; isDisabled?: boolean; description?: string; icon?: string; initials?: string; group?: string; keywords?: string }
type DropdownProps = {
  label: string
  value: string
  options: DropdownItem[]
  isDisabled?: boolean
  leadingIcon?: string
  placeholder?: string
  variant?: 'default' | 'catalog'
  searchPlaceholder?: string
  emptyMessage?: (query: string) => string
  emptyIcon?: EmptyStateIcon
  sectionLabel?: string
  footer?: ReactNode
  popupSize?: 'default' | 'wide' | 'wider'
  popupAlignment?: 'start' | 'end'
  onChange: (value: string) => void
}

export function Dropdown({ label, value, options, isDisabled = false, leadingIcon, placeholder = 'Select option', variant = 'default', searchPlaceholder, emptyMessage, emptyIcon = 'search', sectionLabel, footer, popupSize = 'default', popupAlignment = 'start', onChange }: DropdownProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const selected = options.find(option => option.value === value)
  const selectionLabel = selected?.suffix ? `${selected.label} · ${selected.suffix}` : selected?.label ?? (value || placeholder)
  const isCatalog = variant === 'catalog'
  const matchingOptions = options.map((option, index) => ({ ...option, index })).filter(option =>
    `${option.label} ${option.suffix ?? ''} ${option.description ?? ''} ${option.keywords ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))

  useAnchoredPopover(isOpen, trigger, popup, popupAlignment)

  useEffect(() => {
    if (!isOpen) return
    // Wait until the popup is visible before moving keyboard focus into it.
    const frame = window.requestAnimationFrame(() => {
      const element = active === null ? search.current : document.getElementById(`${id}-option-${active}`)
      element?.focus({ preventScroll: true })
      const list = element?.closest<HTMLElement>('.dropdown-menu-base')
      if (element && list) scrollPopoverItemIntoView(element, list)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [isOpen, active, id])

  useEffect(() => {
    if (!isOpen) return
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [isOpen])

  const open = (isLast = false) => {
    if (isDisabled) return
    const available = options.map((option, index) => ({ ...option, index })).filter(option => !option.isDisabled)
    const initial = isLast ? available.at(-1) : available.find(option => option.value === value) ?? available[0]
    if (!initial && !searchPlaceholder && options.length) return
    setQuery('')
    setActive(searchPlaceholder ? null : initial?.index ?? null)
    setIsOpen(true)
  }
  const close = () => { setIsOpen(false); trigger.current?.focus({ preventScroll: true }) }
  const select = (next: string) => { onChange(next); close() }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && isOpen) { event.preventDefault(); event.stopPropagation(); close(); return }
    if (!isOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); open(event.key === 'ArrowUp') }
      return
    }
    const available = matchingOptions.filter(option => !option.isDisabled)
    const index = available.findIndex(option => option.index === active)
    if (event.target === search.current && event.key === 'Enter') {
      event.preventDefault()
      if (available[0]) select(available[0].value)
      return
    }
    if (!available.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = index < 0 ? (step === 1 ? 0 : available.length - 1) : (index + step + available.length) % available.length
      setActive(available[next].index)
    } else if (event.target === search.current) {
      return
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      setActive((event.key === 'Home' ? available[0] : available[available.length - 1]).index)
    } else if (event.key.length === 1 && event.key !== ' ') {
      const match = available.find(option => option.label.toLowerCase().startsWith(event.key.toLowerCase()))
      if (match) { event.preventDefault(); setActive(match.index) }
    }
  }

  return <div className="dropdown" ref={root} onKeyDown={onKeyDown} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false) }}>
    <DropdownTrigger id={`${id}-trigger`} ref={trigger} disabled={isDisabled} leadingIcon={leadingIcon} aria-label={`${label}: ${selectionLabel}`}
      aria-haspopup="listbox" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-menu` : undefined} state={isOpen ? 'Open' : 'Default'}
      onClick={() => isOpen ? close() : open()}>
      <span className="dropdown-value" data-placeholder={!value || undefined}>{selectionLabel}</span>
    </DropdownTrigger>
    {isOpen && <div ref={popup} popover="manual" data-anchored-popover="" className="dropdown-popup is-open" data-size={popupSize} data-variant={variant}>
      {searchPlaceholder && <label className="dropdown-search"><img src={isCatalog ? catalogSearchIcon : searchIcon} className="icon" alt="" /><input ref={search} type="search"
        aria-label={searchPlaceholder.replace(/…$/, '')} placeholder={searchPlaceholder} value={query} onChange={event => { setQuery(event.target.value); setActive(null) }} /><FocusRing /></label>}
      <DropdownMenuBase id={`${id}-menu`} labelId={`${id}-trigger`}>
        {sectionLabel && matchingOptions.length > 0 && <span className="dropdown-group-label" aria-hidden="true">{sectionLabel}</span>}
        {matchingOptions.map((option, index) => <div className="dropdown-item" role="presentation" key={option.value}>
          {option.group && option.group !== matchingOptions[index - 1]?.group && <span className="dropdown-group-label" aria-hidden="true">{option.group}</span>}
          <DropdownOption id={`${id}-option-${option.index}`} label={option.suffix ? (
            <span className="dropdown-option-label" title={`${option.label} · ${option.suffix}`}><span>{option.label}</span><span>· {option.suffix}</span></span>
          ) : option.label} description={option.description} icon={option.icon} initials={option.initials}
            isSelected={option.value === value} isDisabled={option.isDisabled} hasSelectionIndicator={!isCatalog} onClick={() => select(option.value)} />
        </div>)}
      </DropdownMenuBase>
      {!matchingOptions.length && <div className="dropdown-no-results"><EmptyState size="compact" icon={emptyIcon}
        title={emptyMessage?.(query.trim()) ?? 'No results'} /></div>}
      {footer && <div className="dropdown-footer">{footer}</div>}
    </div>}
  </div>
}
