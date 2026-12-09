import './Dropdown.css'
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { DropdownTrigger } from './DropdownTrigger'
import { DropdownMenuBase } from './DropdownMenuBase'
import { DropdownOption, type DropdownOptionType } from './DropdownOption'
import { DropdownSearchableMenu } from './DropdownSearchableMenu'
import { isDemoControl } from './demoInteraction'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import type { EmptyStateIcon } from './emptyIllustrations'
import { scrollPopoverItemIntoView, useAnchoredPopover } from './useAnchoredPopover'
import { usePopover } from './usePopover'

export type DropdownItem = { value: string; label: string; suffix?: string; isDisabled?: boolean; description?: string; icon?: string; initials?: string; image?: string; leading?: 'Avatar' | 'Flag'; group?: string; keywords?: string }
type DropdownProps = {
  label: string
  value: string
  options: DropdownItem[]
  hasLabel?: boolean
  isField?: boolean
  isRequired?: boolean
  isDisabled?: boolean
  error?: string
  helper?: string
  leadingIcon?: string
  placeholder?: string
  variant?: 'default' | 'catalog'
  optionType?: DropdownOptionType
  searchPlaceholder?: string
  emptyMessage?: (query: string) => string
  emptyDescription?: string
  emptyIcon?: EmptyStateIcon
  footer?: ReactNode
  popupSize?: 'default' | 'wide'
  popupAlignment?: 'start' | 'end'
  onChange: (value: string) => void
}

export function Dropdown({ label, value, options, hasLabel = false, isField = hasLabel, isRequired = false, isDisabled = false, error, helper, leadingIcon, placeholder, variant = 'default', optionType, searchPlaceholder, emptyMessage, emptyDescription, emptyIcon = 'search', footer, popupSize = searchPlaceholder ? 'wide' : 'default', popupAlignment = 'start', onChange }: DropdownProps) {
  const id = useId()
  const { isOpen: isPopoverOpen, setIsOpen, close, root, trigger } = usePopover()
  const [fieldDemo] = useDemoScenario(`${label} field`, isField ? 'Field hover|Field focus|Field disabled|Field error' : '', { targetId: `${id}-field`, isVisible: !isDisabled })
  const isUnavailable = isDisabled || fieldDemo === 'Field disabled'
  const isOpen = isPopoverOpen && !isUnavailable
  const search = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [activeValue, setActiveValue] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const selected = options.find(option => option.value === value)
  const selectionLabel = selected?.suffix ? `${selected.label} · ${selected.suffix}` : selected?.label ?? (value || placeholder || (isField ? 'Select an option' : 'Select option'))
  const [demo, resetDemo] = useDemoScenario(label, searchPlaceholder ? 'Show options|No options' : 'No options', { isPanel: true, isVisible: isOpen, targetId: id })
  const shownError = fieldDemo === 'Field error' ? `Choose a valid option for ${label.toLowerCase()}.` : error
  const description = shownError || helper
  const state = isUnavailable ? 'Disabled' : isOpen ? 'Open' : shownError ? 'Error' : fieldDemo === 'Field hover' ? 'Hover' : fieldDemo === 'Field focus' ? 'Focused' : selected || value ? 'Filled' : 'Default'
  const shownQuery = demo === 'No options' && searchPlaceholder ? 'orbit' : demo === 'Show options' ? '' : query
  const term = shownQuery.trim().toLowerCase()
  const matchingOptions = demo === 'No options' ? [] : options.map((option, index) => ({ ...option, index })).filter(option =>
    `${option.label} ${option.suffix ?? ''} ${option.description ?? ''} ${option.group ?? ''} ${option.keywords ?? ''}`.toLowerCase().includes(term))
  const available = matchingOptions.filter(option => !option.isDisabled)
  const activeOption = available.find(option => option.value === activeValue)
  const activeOptionId = activeOption ? `${id}-option-${activeOption.index}` : undefined
  const empty = matchingOptions.length ? undefined : {
    icon: emptyIcon,
    title: emptyMessage?.(shownQuery.trim()) ?? 'No results',
    description: emptyDescription ?? (searchPlaceholder && term ? 'Try another search.' : undefined),
  }

  useAnchoredPopover(isOpen, trigger, popup, popupAlignment, 'md')

  useLayoutEffect(() => {
    if (isUnavailable) setIsOpen(false)
  }, [isUnavailable, setIsOpen])

  useLayoutEffect(() => {
    if (isOpen) search.current?.focus({ preventScroll: true })
  }, [isOpen])

  useLayoutEffect(() => {
    if (!isOpen || !activeOptionId) return
    const element = document.getElementById(activeOptionId)
    if (!searchPlaceholder) element?.focus({ preventScroll: true })
    const list = element?.closest<HTMLElement>('.dropdown-menu-base')
    if (element && list) scrollPopoverItemIntoView(element, list)
  }, [isOpen, activeOptionId, searchPlaceholder])

  const open = (isLast = false) => {
    if (isUnavailable) return
    const enabled = options.filter(option => !option.isDisabled)
    const initial = isLast ? enabled.at(-1) : enabled.find(option => option.value === value) ?? enabled[0]
    setQuery('')
    setActiveValue(searchPlaceholder && !isLast ? null : initial?.value ?? null)
    setIsOpen(true)
  }
  const select = (next: string) => { onChange(next); close() }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && isOpen) { event.preventDefault(); event.stopPropagation(); close(); return }
    if (!isOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); open(event.key === 'ArrowUp') }
      return
    }
    const isSearch = event.target === search.current
    const isOption = event.target instanceof HTMLElement && event.target.getAttribute('role') === 'option'
    if (!isSearch && !isOption && event.target !== trigger.current) return
    const index = available.findIndex(option => option.value === activeValue)
    if (isSearch && event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      const next = activeOption ?? available[0]
      if (next) select(next.value)
      return
    }
    if (!available.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = index < 0 ? (step === 1 ? 0 : available.length - 1) : (index + step + available.length) % available.length
      setActiveValue(available[next].value)
    } else if (isSearch) {
      return
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      setActiveValue((event.key === 'Home' ? available[0] : available[available.length - 1]).value)
    } else if (event.key.length === 1 && event.key !== ' ') {
      const match = available.find(option => option.label.toLowerCase().startsWith(event.key.toLowerCase()))
      if (match) { event.preventDefault(); setActiveValue(match.value) }
    }
  }

  const groups: { label?: string; options: typeof matchingOptions }[] = []
  for (const option of matchingOptions) {
    const previous = groups.at(-1)
    if (previous && option.group === previous.label) previous.options.push(option)
    else groups.push({ label: option.group, options: [option] })
  }
  const menu = isOpen && <DropdownMenuBase id={`${id}-menu`} labelId={`${id}-trigger`} isRequired={isRequired}>
    {groups.map(({ label: groupLabel, options: items }, index) => {
      const headingId = `${id}-group-${index}`
      return <div className="dropdown-group" role={groupLabel ? 'group' : 'presentation'} aria-labelledby={groupLabel ? headingId : undefined} key={items[0].value}>
        {groupLabel && <>
          {index > 0 && <div className="dropdown-divider" aria-hidden="true" />}
          <div id={headingId} className="dropdown-group-label">{groupLabel}</div>
        </>}
        {items.map(option => <DropdownOption key={option.value} id={`${id}-option-${option.index}`} label={option.suffix ? (
          <span className="dropdown-option-label" title={`${option.label} · ${option.suffix}`}><span>{option.label}</span><span>· {option.suffix}</span></span>
        ) : option.label} description={option.description} icon={option.icon} initials={option.initials} image={option.image} leading={option.leading}
          optionType={option.value === '' ? 'Simple' : optionType} isActive={Boolean(searchPlaceholder) && activeOption === option} isSelected={option.value === value} isDisabled={option.isDisabled}
          onPointerMove={searchPlaceholder && activeValue !== null ? () => setActiveValue(null) : undefined} onClick={() => select(option.value)} />)}
      </div>
    })}
  </DropdownMenuBase>

  return <div className="dropdown" id={`${id}-field`} data-field={isField || undefined} data-disabled={isUnavailable || undefined} ref={root} onKeyDown={onKeyDown} onBlur={event => { if (!isDemoControl(event.relatedTarget) && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false) }}>
    {hasLabel && <label className="dropdown-field-label" htmlFor={`${id}-trigger`}>{label}{isRequired && ' *'}</label>}
    <DropdownTrigger id={`${id}-trigger`} ref={trigger} disabled={isUnavailable} leadingIcon={leadingIcon} aria-label={`${label}: ${selectionLabel}`} size={isField ? 'medium' : 'small'}
      aria-invalid={Boolean(shownError) || undefined} aria-describedby={description ? `${id}-description` : undefined}
      aria-haspopup="listbox" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-menu` : undefined} state={state}
      isPlaceholder={!selected && !value && (state === 'Default' || state === 'Hover')}
      onClick={() => isOpen ? close() : open()}>
      <span className="dropdown-value">{selectionLabel}</span>
    </DropdownTrigger>
    {description && <span className={shownError ? 'input-error' : 'input-helper'} id={`${id}-description`}>{description}</span>}
    {isOpen && <div id={id} ref={popup} popover="manual" data-anchored-popover="" className="dropdown-popup is-open" data-size={popupSize}>
      {searchPlaceholder ? <DropdownSearchableMenu searchRef={search} variant={variant} placeholder={searchPlaceholder} query={shownQuery}
        listId={`${id}-menu`} activeOptionId={activeOptionId} empty={empty} footer={footer} onQueryChange={next => { if (demo) resetDemo(); setQuery(next); setActiveValue(null) }}>
        {menu}
      </DropdownSearchableMenu> : <>
        {menu}
        {empty && <div className="dropdown-no-results"><EmptyState size="compact" {...empty} /></div>}
        {footer && <div className="dropdown-footer">{footer}</div>}
      </>}
    </div>}
  </div>
}
