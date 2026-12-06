import './Dropdown.css'
import type { ReactNode } from 'react'
import { FocusRing } from './FocusRing'

type DropdownOptionProps = {
  id: string
  label: ReactNode
  description?: string
  icon?: string
  initials?: string
  leadingIcon?: ReactNode
  isSelected: boolean
  isDisabled?: boolean
  hasSelectionIndicator?: boolean
  onPointerMove?: () => void
  onPointerDown?: React.PointerEventHandler<HTMLButtonElement>
  state?: 'Default' | 'Hover' | 'Focused' | 'Pressed' | 'Disabled'
  onClick: () => void
}

export function DropdownOption({ id, label, description, icon, initials, leadingIcon, isSelected, isDisabled = false, hasSelectionIndicator = true, onPointerMove, onPointerDown, state = 'Default', onClick }: DropdownOptionProps) {
  return <button id={id} type="button" role="option" aria-selected={isSelected} disabled={isDisabled || state === 'Disabled'}
    tabIndex={-1} className="dropdown-option" data-state={state} onClick={onClick} onPointerMove={onPointerMove} onPointerDown={onPointerDown}>
    <span className="dropdown-option-content">
      {leadingIcon}
      {icon && <span className={description ? 'dropdown-option-icon has-tile' : 'dropdown-option-icon'}><img src={icon} className="icon" alt="" /></span>}
      {initials && <span className="dropdown-option-initials" aria-hidden="true">{initials}</span>}
      <span>{label}{description && <small>{description}</small>}</span>
    </span>{isSelected && hasSelectionIndicator && <span className="dropdown-check" aria-hidden="true">✓</span>}<FocusRing />
  </button>
}
