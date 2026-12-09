import './Dropdown.css'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { DropdownTrigger } from './DropdownTrigger'
import { DropdownMenuBase } from './DropdownMenuBase'
import { DropdownOption } from './DropdownOption'
import { isDemoControl } from './demoInteraction'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import type { EmptyStateIcon } from './emptyIllustrations'
import { FocusRing } from './FocusRing'
import { scrollPopoverItemIntoView, useAnchoredPopover } from './useAnchoredPopover'
import { usePopover } from './usePopover'
import searchIcon from '../assets/remaining2_imgSearchMd.svg'
import catalogSearchIcon from '../assets/catalog-option-search.svg'

export type DropdownItem = { value: string; label: string; suffix?: string; isDisabled?: boolean; description?: string; icon?: string; initials?: string; image?: string; leading?: 'Avatar' | 'Flag'; group?: string; keywords?: string }
type DropdownProps = {
  label: string
  value: string
  options: DropdownItem[]
  hasLabel?: boolean
  isRequired?: boolean
  isDisabled?: boolean
  error?: string
  helper?: string
  leadingIcon?: string
  placeholder?: string
  variant?: 'default' | 'catalog'
  searchPlaceholder?: string
  emptyMessage?: (query: string) => string
  emptyDescription?: string
  emptyIcon?: EmptyStateIcon
  footer?: ReactNode
  popupSize?: 'default' | 'wide'
  popupAlignment?: 'start' | 'end'
  onChange: (value: string) => void
}

export function Dropdown({ label, value, options, hasLabel = false, isRequired = false, isDisabled = false, error, helper, leadingIcon, placeholder, variant = 'default', searchPlaceholder, emptyMessage, emptyDescription, emptyIcon = 'search', footer, popupSize = 'default', popupAlignment = 'start', onChange }: DropdownProps) {
  const id = useId()
  const { isOpen: isPopoverOpen, setIsOpen, close, root, trigger } = usePopover()
  const isOpen = isPopoverOpen && !isDisabled
  const search = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const selected = options.find(option => option.value === value)
  const selectionLabel = selected?.suffix ? `${selected.label} · ${selected.suffix}` : selected?.label ?? (value || placeholder || (hasLabel ? 'Select an option' : 'Select option'))
  const isCatalog = variant === 'catalog'
  const [demo] = useDemoScenario(label, 'No options', { isPanel: true, isVisible: isOpen, targetId: id })
  const [fieldDemo] = useDemoScenario(`${label} field`, hasLabel ? 'Field error' : '', { targetId: `${id}-field` })
  const shownError = fieldDemo ? `Choose a valid option for ${label.toLowerCase()}.` : error
  const description = shownError || helper
  const state = isDisabled ? 'Disabled' : isOpen ? 'Open' : shownError ? 'Error' : value ? 'Filled' : 'Default'
  const matchingOptions = demo === 'No options' ? [] : options.map((option, index) => ({ ...option, index })).filter(option =>
    `${option.label} ${option.suffix ?? ''} ${option.description ?? ''} ${option.keywords ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))

  useAnchoredPopover(isOpen, trigger, popup, popupAlignment, 'md')

  useEffect(() => {
    if (isDisabled) setIsOpen(false)
  }, [isDisabled, setIsOpen])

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

  const open = (isLast = false) => {
    if (isDisabled) return
    const available = options.map((option, index) => ({ ...option, index })).filter(option => !option.isDisabled)
    const initial = isLast ? available.at(-1) : available.find(option => option.value === value) ?? available[0]
    setQuery('')
    setActive(searchPlaceholder ? null : initial?.index ?? null)
    setIsOpen(true)
  }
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

  return <div className="dropdown" id={`${id}-field`} data-field={hasLabel || undefined} ref={root} onKeyDown={onKeyDown} onBlur={event => { if (!isDemoControl(event.relatedTarget) && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false) }}>
    {hasLabel && <label className="dropdown-field-label" htmlFor={`${id}-trigger`}>{label}{isRequired && ' *'}</label>}
    <DropdownTrigger id={`${id}-trigger`} ref={trigger} disabled={isDisabled} leadingIcon={leadingIcon} aria-label={`${label}: ${selectionLabel}`} size={hasLabel ? 'medium' : 'small'}
      aria-invalid={Boolean(shownError) || undefined} aria-describedby={description ? `${id}-description` : undefined}
      aria-haspopup="listbox" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-menu` : undefined} state={state}
      onClick={() => isOpen ? close() : open()}>
      <span className="dropdown-value">{selectionLabel}</span>
    </DropdownTrigger>
    {description && <span className={shownError ? 'input-error' : 'input-helper'} id={`${id}-description`}>{description}</span>}
    {isOpen && <div id={id} ref={popup} popover="manual" data-anchored-popover="" className="dropdown-popup is-open" data-size={popupSize} data-variant={variant}>
      {searchPlaceholder && <label className="dropdown-search"><img src={isCatalog ? catalogSearchIcon : searchIcon} className="icon" alt="" /><input ref={search} type="search"
        aria-label={searchPlaceholder.replace(/…$/, '')} placeholder={searchPlaceholder} value={query} onChange={event => { setQuery(event.target.value); setActive(null) }} /><FocusRing /></label>}
      <DropdownMenuBase id={`${id}-menu`} labelId={`${id}-trigger`} isRequired={isRequired}>
        {matchingOptions.map((option, index) => <div className="dropdown-item" role="presentation" key={option.value}>
          {option.group && option.group !== matchingOptions[index - 1]?.group && <span className="dropdown-group-label" data-divider={index > 0 || undefined} aria-hidden="true">{option.group}</span>}
          <DropdownOption id={`${id}-option-${option.index}`} label={option.suffix ? (
            <span className="dropdown-option-label" title={`${option.label} · ${option.suffix}`}><span>{option.label}</span><span>· {option.suffix}</span></span>
          ) : option.label} description={option.description} icon={option.icon} initials={option.initials} image={option.image} leading={option.leading}
            isSelected={option.value === value} isDisabled={option.isDisabled} onClick={() => select(option.value)} />
        </div>)}
      </DropdownMenuBase>
      {!matchingOptions.length && <div className="dropdown-no-results"><EmptyState size="compact" icon={emptyIcon}
        title={emptyMessage?.(query.trim()) ?? 'No results'} description={emptyDescription ?? (searchPlaceholder && query.trim() ? 'Try another search.' : undefined)} /></div>}
      {footer && <div className="dropdown-footer">{footer}</div>}
    </div>}
  </div>
}
