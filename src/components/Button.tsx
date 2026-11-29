import './Button.css'
import type { ButtonHTMLAttributes, Ref } from 'react'
import { FocusRing } from './FocusRing'
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  hierarchy?: 'primary' | 'secondary'
  appearance?: 'filled' | 'ghost'
  size?: 'small' | 'medium'
  leadingIcon?: string
  isIconOnly?: boolean
  hasBadge?: boolean
  ref?: Ref<HTMLButtonElement>
}
export function Button({ className = '', hierarchy = 'secondary', appearance = 'filled', size = 'small', leadingIcon, isIconOnly = false, hasBadge = false, children, ...props }: ButtonProps) {
  return <button className={`button button--${hierarchy} button--${size}${appearance === 'ghost' ? ' button--ghost' : ''}${isIconOnly ? ' button--icon' : ''} ${className}`} type="button" {...props}>{leadingIcon && <span className="button-leading-icon" style={{ maskImage: `url('${leadingIcon.replaceAll("'", '%27')}')` }} aria-hidden="true" />}{children}{hasBadge && <span className="button-badge" aria-hidden="true" />}<FocusRing /></button>
}
