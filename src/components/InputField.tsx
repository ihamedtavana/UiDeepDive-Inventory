import { useId, useState } from 'react'
import type { InputHTMLAttributes, MouseEventHandler } from 'react'
import calendar from '../assets/top1_imgCalendar.svg'
import { Button } from './Button'
import { FocusRing } from './FocusRing'
import { useDemoScenario } from './demoScenarios'

type InputFieldState = 'Default' | 'Hover' | 'Filled' | 'Pressed' | 'Focused' | 'Typing' | 'Error' | 'Disabled'

type TrailingIconProps = {
  trailingIcon?: string
  onTrailingIconClick?: never
  trailingIconLabel?: never
  isTrailingIconPressed?: never
} | {
  trailingIcon: string
  onTrailingIconClick: MouseEventHandler<HTMLButtonElement>
  trailingIconLabel: string
  isTrailingIconPressed?: boolean
}

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  helper?: string
  leadingIcon?: string
  state?: InputFieldState
} & TrailingIconProps

export function InputField({ label, error, helper, state, leadingIcon, trailingIcon, onTrailingIconClick, trailingIconLabel, isTrailingIconPressed, onFocus, onChange, onBlur, ...props }: InputFieldProps) {
  const generatedId = useId()
  const id = props.id ?? generatedId
  const [uncontrolledDate, setUncontrolledDate] = useState(props.defaultValue)
  const [isEditing, setIsEditing] = useState(false)
  const isDate = props.type === 'date'
  const isDisabled = props.disabled || state === 'Disabled'
  const isInvalid = Boolean(error) || state === 'Error' || props['aria-invalid'] === true || props['aria-invalid'] === 'true'
  const controlId = `${id}-control`
  const [demo] = useDemoScenario(`${label} field`, state || props.readOnly ? '' : isDate ? 'Field hover' : 'Field hover|Field typing', {
    targetId: controlId, isVisible: !isDisabled && !isInvalid,
  })
  const isTypingPreview = !isDisabled && !isInvalid && (state === 'Typing' || demo === 'Field typing')
  const fieldState = isDisabled ? 'Disabled' : isInvalid ? 'Error' : state ?? (isTypingPreview || isEditing ? 'Typing' : demo === 'Field hover' ? 'Hover' : undefined)
  const dateValue = props.value ?? uncontrolledDate
  const rawValue = typeof dateValue === 'string' ? dateValue : ''
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawValue) ? new Date(`${rawValue}T00:00:00`) : null
  const hasDate = date !== null && !Number.isNaN(date.getTime())
  const displayValue = hasDate ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : props.placeholder ?? 'Select date'
  const description = error || helper
  const icon = (src: string, className = '') => <span className={`icon input-field-icon ${className}`} style={{ maskImage: `url('${src.replaceAll("'", '%27')}')` }} aria-hidden="true" />
  const inputProps: InputHTMLAttributes<HTMLInputElement> = {
    ...props, id, disabled: isDisabled, placeholder: props.placeholder ?? (demo === 'Field typing' ? 'Enter a value' : undefined),
    'aria-label': props['aria-label'] ?? label,
    'aria-invalid': isInvalid || props['aria-invalid'],
    'aria-describedby': [props['aria-describedby'], description ? `${id}-description` : undefined].filter(Boolean).join(' ') || undefined,
    onFocus: event => {
      if (!isDate && !props.readOnly && document.documentElement.dataset.focusMode !== 'keyboard') setIsEditing(true)
      onFocus?.(event)
    },
    onChange: event => {
      if (isDate && props.value === undefined) setUncontrolledDate(event.target.value)
      if (!isDate && event.currentTarget === document.activeElement) setIsEditing(true)
      onChange?.(event)
    },
    onBlur: event => {
      setIsEditing(false)
      onBlur?.(event)
    },
  }
  return <div className="input-field" data-disabled={isDisabled || undefined}>
    <label htmlFor={id}>{label}</label>
    <span id={controlId} className={`input-field-control${isDate ? ' input-field-date' : ''}`} data-state={fieldState}
      data-empty={isDate && !hasDate || undefined} data-typing-preview={isTypingPreview || undefined}>
      {leadingIcon && icon(leadingIcon, 'input-field-leading-icon')}
      {isDate ? <>
        <span className="input-field-date-value" aria-hidden="true">{displayValue}</span>
        {icon(calendar, 'input-field-trailing-icon')}
        <input {...inputProps} />
      </> : <>
        {isTypingPreview && <span className="input-field-preview-caret" aria-hidden="true" />}
        <input {...inputProps} />
        {trailingIcon && (onTrailingIconClick ? <Button className="input-field-trailing-action" appearance="ghost" isIconOnly disabled={isDisabled} aria-label={trailingIconLabel} aria-controls={id} aria-pressed={isTrailingIconPressed} onPointerDown={event => event.preventDefault()} onClick={onTrailingIconClick}>{icon(trailingIcon)}</Button> : icon(trailingIcon, 'input-field-trailing-icon'))}
      </>}
      <FocusRing />
    </span>
    {description && <span id={`${id}-description`} className={isInvalid ? 'input-error' : 'input-helper'}>{description}</span>}
  </div>
}

