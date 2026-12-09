import './Dropdown.css'
import type { ComponentProps, ReactNode } from 'react'
import chevron from '../assets/iconChevronDown.svg'
import { Button } from './Button'

type DropdownTriggerProps = Omit<ComponentProps<typeof Button>, 'children' | 'leadingIcon'> & {
  children: ReactNode
  leadingIcon?: ReactNode
  isPlaceholder?: boolean
  state?: 'Default' | 'Hover' | 'Focused' | 'Open' | 'Filled' | 'Disabled' | 'Error'
}

export function DropdownTrigger({ children, leadingIcon, state = 'Default', isPlaceholder = state === 'Default' || state === 'Hover', className = '', disabled, ...buttonProps }: DropdownTriggerProps) {
  return <Button {...buttonProps} leadingIcon={typeof leadingIcon === 'string' ? leadingIcon : undefined} className={`dropdown-trigger ${className}`}
    disabled={disabled || state === 'Disabled'} data-state={state} data-placeholder={isPlaceholder || undefined}
    data-button-preview={state === 'Focused' ? 'focused' : state === 'Hover' ? 'hover' : undefined}>
    {typeof leadingIcon !== 'string' && leadingIcon}{children}
    <span className={`icon dropdown-chevron${state === 'Open' ? ' is-open' : ''}`} style={{ maskImage: `url('${chevron.replaceAll("'", '%27')}')` }} aria-hidden="true" />
  </Button>
}
