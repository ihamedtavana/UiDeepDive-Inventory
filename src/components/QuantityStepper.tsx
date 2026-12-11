import { useId } from 'react'
import { Button } from './Button'
import { useDemoScenario } from './demoScenarios'
import { FocusRing } from './FocusRing'
import styles from './QuantityStepper.module.css'

type QuantityStepperState = 'Default' | 'Hover' | 'Filled' | 'Pressed' | 'Focused' | 'Error' | 'Disabled'

type QuantityStepperProps = {
  value: string
  helper?: string
  hasError?: boolean
  isDisabled?: boolean
  state?: QuantityStepperState
  onChange: (value: string) => void
  onSubmit?: () => void
  variant?: 'stock' | 'documentation'
  labelId?: string
  placeholder?: string
}

export function QuantityStepper({ value, helper, hasError, isDisabled, state, onChange, onSubmit, variant = 'stock', labelId, placeholder = '0' }: QuantityStepperProps) {
  const helperId = useId()
  const quantity = Number(value)
  const isDocumentation = variant === 'documentation'
  const controlId = `${helperId}-control`
  const isFieldDisabled = isDisabled || state === 'Disabled'
  const isInvalid = hasError || state === 'Error'
  const [demo] = useDemoScenario('Quantity field', state ? '' : 'Field hover', {
    targetId: controlId, isVisible: !isFieldDisabled && !isInvalid,
  })
  const fieldState = isFieldDisabled ? 'Disabled' : isInvalid ? 'Error' : state ?? (demo === 'Field hover' ? 'Hover' : undefined)
  const adjust = (delta: number) => onChange(String(Math.max(0, Math.min(999, quantity + delta))))

  return <div className={styles.field} data-state={fieldState}>
    <div id={controlId} className={styles.stepper} data-state={fieldState}>
      <Button appearance="ghost" size="medium" isIconOnly aria-label={isDocumentation ? 'Decrease quantity' : 'Remove one unit'} disabled={isFieldDisabled || state === 'Default' || quantity === 0} onClick={() => adjust(-1)}>
        <span className={styles.decrease} aria-hidden="true" />
      </Button>
      <label className={styles.value}>
        <span className={styles.valueContent}>
          <input aria-label="Quantity to add" aria-labelledby={labelId} aria-describedby={helper ? helperId : undefined} aria-invalid={isInvalid || undefined}
            role={isDocumentation ? 'spinbutton' : undefined} aria-valuemin={isDocumentation ? 0 : undefined}
            aria-valuemax={isDocumentation ? 999 : undefined} aria-valuenow={isDocumentation ? quantity : undefined}
            inputMode="numeric" maxLength={3} autoComplete="off" value={value} placeholder={placeholder}
            size={Math.max((value || placeholder).length, 1)} disabled={isFieldDisabled}
            onChange={event => { if (/^\d{0,3}$/.test(event.target.value)) onChange(event.target.value) }}
            onFocus={event => event.currentTarget.select()}
            onBlur={() => onChange(String(quantity))}
            onKeyDown={event => {
              if (event.key === 'Enter' && onSubmit) { event.preventDefault(); onSubmit() }
              if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                event.preventDefault()
                adjust(event.key === 'ArrowUp' ? 1 : -1)
              }
            }} />
          <span aria-hidden="true">units</span>
        </span>
      </label>
      <Button appearance="ghost" size="medium" isIconOnly aria-label={isDocumentation ? 'Increase quantity' : 'Add one unit'} disabled={isFieldDisabled || quantity >= 999} onClick={() => adjust(1)}>
        <span className={styles.increase} aria-hidden="true" />
      </Button>
      <FocusRing />
    </div>
    {helper && <p id={helperId} className={styles.helper}>{helper}</p>}
  </div>
}
