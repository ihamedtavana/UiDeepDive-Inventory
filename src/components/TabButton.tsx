import './TabButton.css'
import type { ComponentProps, ReactNode } from 'react'
import { FocusRing } from './FocusRing'

type TabButtonProps = Pick<ComponentProps<'button'>, 'ref' | 'aria-expanded' | 'aria-haspopup' | 'aria-controls'> & {
  children: ReactNode; badge?: ReactNode; isSelected: boolean; isDisabled?: boolean; onClick?: () => void
}

export function TabButton({ children, badge, isSelected, isDisabled, onClick, ...props }: TabButtonProps) {
  return <button type="button" className={`tab-button${isSelected ? ' is-selected' : ''}`} aria-pressed={isSelected} disabled={isDisabled} onClick={onClick} {...props}>{badge}{children}<FocusRing /></button>
}
