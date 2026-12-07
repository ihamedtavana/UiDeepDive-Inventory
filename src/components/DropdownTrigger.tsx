import './Dropdown.css'
import type { ComponentProps, ReactNode } from 'react'
import chevron from '../assets/iconChevronDown.svg'
import { Button } from './Button'

type DropdownTriggerProps = Omit<ComponentProps<typeof Button>, 'children' | 'leadingIcon'> & {
  children: ReactNode
  leadingIcon?: ReactNode
  state?: 'Default' | 'Focused' | 'Open'
}

export function DropdownTrigger({ children, leadingIcon, state = 'Default', className = '', ...buttonProps }: DropdownTriggerProps) {
  return <Button {...buttonProps} leadingIcon={typeof leadingIcon === 'string' ? leadingIcon : undefined} className={`dropdown-trigger ${className}`}
    data-button-preview={state === 'Focused' ? 'focused' : undefined}>
    {typeof leadingIcon !== 'string' && leadingIcon}{children}
    <span className={`icon dropdown-chevron${state === 'Open' ? ' is-open' : ''}`} style={{ maskImage: `url('${chevron.replaceAll("'", '%27')}')` }} aria-hidden="true" />
  </Button>
}
