import './Dropdown.css'
import type { ReactNode } from 'react'
import { FocusRing } from './FocusRing'

export type DropdownOptionType = 'Simple' | 'Two-line' | 'Icon box' | 'Avatar'

type DropdownOptionProps = {
  id: string
  label: ReactNode
  description?: string
  icon?: string
  initials?: string
  image?: string
  leading?: 'Avatar' | 'Flag'
  leadingIcon?: ReactNode
  optionType?: DropdownOptionType
  isActive?: boolean
  isSelected: boolean
  isDisabled?: boolean
  hasSelectionIndicator?: boolean
  onPointerMove?: () => void
  onPointerDown?: React.PointerEventHandler<HTMLButtonElement>
  state?: 'Default' | 'Hover' | 'Focused' | 'Pressed' | 'Disabled'
  onClick: () => void
}

export function DropdownOption({ id, label, description, icon, initials, image, leading = 'Avatar', leadingIcon, optionType, isActive = false, isSelected, isDisabled = false, hasSelectionIndicator = true, onPointerMove, onPointerDown, state = 'Default', onClick }: DropdownOptionProps) {
  const type = optionType ?? (image || initials ? leading === 'Flag' ? 'Icon box' : 'Avatar' : description ? icon ? 'Icon box' : 'Two-line' : 'Simple')
  const isIconTile = type === 'Icon box' && !image

  return <button id={id} type="button" role="option" aria-selected={isSelected} disabled={isDisabled || state === 'Disabled'}
    tabIndex={-1} className="dropdown-option" data-state={state} data-active={isActive || undefined} data-option-type={type}
    onClick={onClick} onPointerMove={onPointerMove} onPointerDown={onPointerDown}>
    <span className="dropdown-option-content">
      {leadingIcon}
      {icon && <span className={isIconTile ? 'dropdown-option-icon has-tile' : 'dropdown-option-icon'}><img src={icon} className="icon" alt="" /></span>}
      {image ? <span className="dropdown-option-image" data-leading={leading}><img src={image} alt="" /></span> : initials && <span className="dropdown-option-initials" aria-hidden="true">{initials}</span>}
      <span className="dropdown-option-text">{label}{description && <small>{description}</small>}</span>
    </span>{isSelected && hasSelectionIndicator && <span className="icon dropdown-check" aria-hidden="true" />}<FocusRing />
  </button>
}
