import { useId, useState } from 'react'
import { Button } from './Button'
import { InputField } from './InputField'
export type DateRange = { start: string; end: string }
export function CustomDateRange({ value, onApply, onCancel, variant = 'popover', headingId }: {
  value: DateRange
  onApply: (value: DateRange) => void
  onCancel: () => void
  variant?: 'popover' | 'embedded'
  headingId?: string
}) {
  const id = useId()
  const titleId = headingId ?? `${id}-title`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const [start, setStart] = useState(value.start)
  const [end, setEnd] = useState(value.end)
  const isInvalid = !start || !end || start > end
  return <div className="selection-panel date-panel" role={variant === 'popover' ? 'dialog' : 'group'}
    aria-labelledby={titleId} aria-describedby={hintId} onKeyDown={event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      onCancel()
    }}>
    <div className="selection-heading"><strong id={titleId}>Custom date range</strong><span id={hintId}>Select a start and end date.</span></div>
    <div className="date-inputs">
      <InputField label="Start date" type="date" value={start} aria-describedby={isInvalid ? errorId : undefined} onChange={event => setStart(event.target.value)} />
      <InputField label="End date" type="date" value={end} aria-describedby={isInvalid ? errorId : undefined} onChange={event => setEnd(event.target.value)} />
    </div>
    {isInvalid && <span className="input-error" id={errorId} role="alert">Choose a valid date range.</span>}
    <div className="selection-actions"><Button onClick={onCancel}>Cancel</Button><Button hierarchy="primary" disabled={isInvalid} onClick={() => onApply({ start, end })}>Apply</Button></div>
  </div>
}
