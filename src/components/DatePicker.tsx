import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from './Button'
import { usePopover } from './usePopover'
import { scrollPopoverItemIntoView, useAnchoredPopover } from './useAnchoredPopover'
import { dateFromValue, dateLabel, localDateValue } from './dateValues'
import type { DateRange } from './dashboardPeriod'
import { TabButton } from './TabButton'
import calendarIcon from '../assets/top1_imgCalendar.svg'
import chevron from '../assets/imgChevronRight.svg'
import chevronDown from '../assets/iconChevronDown.svg'
import './InventoryInteractions.css'

const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' })

type DatePickerProps = { label: string; latestDate: string; helper?: string; alignment?: 'start' | 'end'; isDisabled?: boolean } & (
  | { isRange?: false; value: string; onChange: (value: string) => void }
  | ({ isRange: true; value: DateRange; onChange: (value: DateRange) => void } & (
    | { isSelected: boolean; fieldValue?: never }
    | { fieldValue: string; isSelected?: never }
  ))
)

export function DatePicker(props: DatePickerProps) {
  const { label, latestDate, helper, alignment = 'start', isRange, isDisabled = false } = props
  const rangeField = props.isRange ? props.fieldValue : undefined
  const value = isRange ? props.value : { start: props.value, end: props.value }
  const id = useId()
  const { isOpen: isCalendarOpen, setIsOpen, close, root, trigger } = usePopover()
  const isOpen = isCalendarOpen && !isDisabled
  const popup = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState(value)
  const [focused, setFocused] = useState(value.end || latestDate)
  const [month, setMonth] = useState(() => dateFromValue(value.end || latestDate))
  const today = localDateValue(new Date())
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7
  const dates = Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - offset + 1))

  useAnchoredPopover(isOpen, trigger, popup, alignment, isRange && rangeField === undefined ? 'lg' : 'sm')
  useLayoutEffect(() => {
    if (isDisabled) setIsOpen(false)
  }, [isDisabled, setIsOpen])
  useLayoutEffect(() => {
    const panel = popup.current
    if (!isOpen || !panel) return
    const day = panel.querySelector<HTMLElement>(`[data-date="${focused}"]`)
    if (!day) return
    day.focus({ preventScroll: true })
    scrollPopoverItemIntoView(day, panel)
  }, [focused, isOpen])

  function focusDate(next: Date) {
    const nextValue = localDateValue(next)
    if (nextValue > latestDate) return
    setFocused(nextValue)
    setMonth(next)
  }

  function changeMonth(step: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + step, 1)
    const value = localDateValue(next)
    if (value <= latestDate) {
      setMonth(next)
      setFocused(value)
    }
  }

  function handleGridKey(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (event.key === 'PageUp' || event.key === 'PageDown') { event.preventDefault(); changeMonth(event.key === 'PageUp' ? -1 : 1); return }
    if (moves[event.key] === undefined) return
    event.preventDefault()
    const next = dateFromValue(focused)
    next.setDate(next.getDate() + moves[event.key])
    focusDate(next)
  }

  function toggle() {
    if (isOpen) { close(); return }
    const next = value.end && value.end <= latestDate ? value.end : latestDate
    setDraft(value)
    setFocused(next)
    setMonth(dateFromValue(next))
    setIsOpen(true)
  }

  function selectDay(date: Date) {
    const day = localDateValue(date)
    setDraft(current => {
      if (!isRange) return { start: day, end: day }
      if (current.end || !current.start) return { start: day, end: '' }
      return day < current.start ? { start: day, end: current.start } : { start: current.start, end: day }
    })
    focusDate(date)
  }

  function apply() {
    if (props.isRange) props.onChange(draft)
    else props.onChange(draft.start)
    close()
  }

  const triggerProps = { ref: trigger, disabled: isDisabled, 'aria-expanded': isOpen, 'aria-haspopup': 'dialog' as const, 'aria-controls': isOpen ? id : undefined, onClick: toggle }

  return <div className={`date-picker${isRange ? ' date-picker--range' : ''}`} ref={root}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false) }}
    onKeyDown={event => { if (event.key === 'Escape' && isOpen) { event.preventDefault(); event.stopPropagation(); close() } }}>
    {props.isRange && rangeField === undefined ? <TabButton isSelected={Boolean(props.isSelected)} {...triggerProps}>Custom</TabButton> : <>
      <span>{label}</span>
      <Button size="medium" leadingIcon={calendarIcon} className="date-picker-trigger" aria-label={`${label}: ${rangeField ?? (value.start ? dateLabel(value.start) : 'Select date')}`} {...triggerProps}>
        {rangeField ?? (value.start ? `${value.start === today ? 'Today, ' : ''}${dateLabel(value.start)}` : 'Select date')}
        {rangeField !== undefined && <img className={`icon dropdown-chevron${isOpen ? ' is-open' : ''}`} src={chevronDown} alt="" />}
      </Button>
    </>}
    {isOpen && <div id={id} ref={popup} popover="manual" data-anchored-popover="" role="dialog" aria-labelledby={`${id}-label`} className="date-picker-panel">
      <div><strong id={`${id}-label`}>{label}</strong>{helper && <p className="interaction-muted">{helper}</p>}</div>
      <div className="date-picker-month">
        <Button isIconOnly appearance="ghost" className="date-picker-previous" leadingIcon={chevron} aria-label="Previous month" onClick={() => changeMonth(-1)} />
        <strong aria-live="polite">{monthLabel.format(month)}</strong>
        <Button isIconOnly appearance="ghost" leadingIcon={chevron} aria-label="Next month" disabled={localDateValue(new Date(month.getFullYear(), month.getMonth() + 1, 1)) > latestDate} onClick={() => changeMonth(1)} />
      </div>
      <div className="date-picker-grid" role="group" aria-label="Calendar dates" onKeyDown={handleGridKey}>
        {weekdays.map(day => <span aria-hidden="true" className="interaction-muted" key={day}>{day}</span>)}
        {dates.map(date => {
          const day = localDateValue(date)
          const inMonth = date.getMonth() === month.getMonth()
          const isEndpoint = day === draft.start || day === draft.end
          const isBetween = day > draft.start && day < draft.end
          return <Button key={day} data-date={day} data-outside-month={!inMonth || undefined} tabIndex={day === focused ? 0 : -1}
            hierarchy={isEndpoint ? 'primary' : 'secondary'} appearance={isEndpoint ? 'filled' : 'ghost'} data-in-range={isBetween || undefined}
            disabled={day > latestDate} aria-label={longDate.format(date)} aria-current={day === today ? 'date' : undefined} aria-pressed={isEndpoint || isBetween}
            onClick={() => selectDay(date)}>{date.getDate()}</Button>
        })}
      </div>
      <div className="date-picker-actions"><Button appearance="ghost" disabled={today > latestDate} onClick={() => { setDraft({ start: today, end: today }); focusDate(dateFromValue(today)) }}>Today</Button>
        <div><Button onClick={close}>Cancel</Button><Button hierarchy="primary" disabled={!draft.start || !draft.end || draft.end > latestDate} onClick={apply}>Apply</Button></div>
      </div>
    </div>}
  </div>
}
