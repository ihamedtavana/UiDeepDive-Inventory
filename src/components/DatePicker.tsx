import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from './Button'
import { DropdownTrigger } from './DropdownTrigger'
import { usePopover } from './usePopover'
import { useDemoScenario } from './demoScenarios'
import { isDemoControl } from './demoInteraction'
import { scrollPopoverItemIntoView, useAnchoredPopover } from './useAnchoredPopover'
import { dateFromValue, dateLabel, localDateValue } from './dateValues'
import type { DateRange } from './dashboardPeriod'
import { TabButton } from './TabButton'
import calendarIcon from '../assets/top1_imgCalendar.svg'
import chevron from '../assets/imgChevronRight.svg'
import './DatePicker.css'

const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long' })
const shortMonthLabel = new Intl.DateTimeFormat('en-US', { month: 'short' })
const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' })
const periodNames = { day: 'month', month: 'year', year: '12 years' } as const
type CalendarView = keyof typeof periodNames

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
  const [view, setView] = useState<CalendarView>('day')
  const [firstYear, setFirstYear] = useState(() => month.getFullYear() - 6)
  const [demo, resetDemo] = useDemoScenario(label, `${isRange ? 'No dates selected|Start date selected|Date range selected' : 'No date selected|Date selected'}|Month view|Year view`, { isPanel: true, isVisible: isOpen, targetId: id })
  const shownView = demo === 'Month view' ? 'month' : demo === 'Year view' ? 'year' : demo ? 'day' : view
  const year = month.getFullYear()
  const today = localDateValue(new Date())
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7
  const dates = Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - offset + 1))

  const availableDates = dates.filter(date => date.getMonth() === month.getMonth() && localDateValue(date) <= latestDate)
  const previewStart = availableDates[0] ? localDateValue(availableDates[0]) : ''
  const previewEnd = availableDates[4] ? localDateValue(availableDates[4]) : previewStart
  const shownDraft = demo === 'Date range selected' ? { start: previewStart, end: previewEnd } :
    demo === 'Date selected' ? { start: previewStart, end: previewStart } : demo === 'Start date selected' ? { start: previewStart, end: '' } :
      demo === 'No date selected' || demo === 'No dates selected' ? { start: '', end: '' } : draft
  const selectedDate = shownDraft.end || shownDraft.start
  const isMonthView = shownView === 'month'
  const isYearView = shownView === 'year'
  const periods = shownView === 'day' ? [] : Array.from({ length: 12 }, (_, index) => isMonthView ? new Date(year, index, 1) : new Date(firstYear + index, 0, 1))
  const nextPeriod = isYearView ? new Date(firstYear + 12, 0, 1) : isMonthView ? new Date(year + 1, 0, 1) : new Date(year, month.getMonth() + 1, 1)

  useAnchoredPopover(isOpen, trigger, popup, alignment, 'md')
  useLayoutEffect(() => {
    if (isDisabled) setIsOpen(false)
  }, [isDisabled, setIsOpen])
  useLayoutEffect(() => {
    const panel = popup.current
    if (!isOpen || !panel) return
    if (panel.contains(document.activeElement) && document.activeElement?.closest('.date-picker-header')) return
    const cell = shownView === 'day' ? panel.querySelector<HTMLElement>(`[data-date="${focused}"]`) :
      panel.querySelector<HTMLElement>('.date-picker-periods button[tabindex="0"]')
    cell?.focus({ preventScroll: true })
    if (cell) scrollPopoverItemIntoView(cell, panel)
  }, [focused, isOpen, shownView])

  function focusDate(next: Date) {
    const nextValue = localDateValue(next)
    if (nextValue > latestDate) return
    setFocused(nextValue)
    setMonth(next)
  }

  function changePeriod(step: number) {
    if (isYearView) {
      if (step < 0 || localDateValue(nextPeriod) <= latestDate) setFirstYear(current => current + step * 12)
      return
    }
    const next = isMonthView ? new Date(year + step, 0, 1) : new Date(year, month.getMonth() + step, 1)
    focusDate(next)
  }

  function switchView(next: CalendarView) {
    if (demo) resetDemo()
    if (next === 'year') setFirstYear(year - 6)
    setView(shownView === next ? 'day' : next)
  }

  function selectPeriod(date: Date) {
    if (demo) resetDemo()
    if (isYearView) {
      const latest = dateFromValue(latestDate)
      const year = date.getFullYear()
      const nextMonth = year === latest.getFullYear() ? Math.min(month.getMonth(), latest.getMonth()) : month.getMonth()
      focusDate(new Date(year, nextMonth, 1))
      setView('month')
    } else {
      const day = dateFromValue(focused).getDate()
      const candidate = localDateValue(new Date(date.getFullYear(), date.getMonth(), Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate())))
      focusDate(dateFromValue(candidate > latestDate ? latestDate : candidate))
      setView('day')
    }
  }

  function goToToday() {
    const date = dateFromValue(today)
    if (shownView === 'day') {
      if (demo) resetDemo()
      setDraft({ start: today, end: today })
      focusDate(date)
    } else selectPeriod(date)
  }

  function handlePeriodKey(event: KeyboardEvent<HTMLDivElement>) {
    const columns = isYearView ? 3 : 4
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }
    const step = moves[event.key]
    if (step === undefined) return
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const next = buttons[buttons.findIndex(button => button === event.target) + step]
    event.preventDefault()
    if (next && !next.disabled) next.focus()
  }

  function handleGridKey(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (event.key === 'PageUp' || event.key === 'PageDown') { event.preventDefault(); changePeriod(event.key === 'PageUp' ? -1 : 1); return }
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
    setFirstYear(dateFromValue(next).getFullYear() - 6)
    setView('day')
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
    if (demo) { resetDemo(); return }
    if (props.isRange) props.onChange(draft)
    else props.onChange(draft.start)
    close()
  }

  const triggerProps = { ref: trigger, disabled: isDisabled, 'aria-expanded': isOpen, 'aria-haspopup': 'dialog' as const, 'aria-controls': isOpen ? id : undefined, onClick: toggle }
  const fieldLabel = rangeField ?? (value.start ? dateLabel(value.start) : 'Select date')
  const fieldState = isOpen ? 'Open' : rangeField || value.start ? 'Filled' : 'Default'
  const periodTabStop = periods.find(date => date.getFullYear() === year && (!isMonthView || date.getMonth() === month.getMonth())) ?? periods[0]

  return <div className={`date-picker${isRange ? ' date-picker--range' : ''}`} ref={root}
    onBlur={event => { if (!isDemoControl(event.relatedTarget) && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false) }}
    onKeyDown={event => { if (event.key === 'Escape' && isOpen) { event.preventDefault(); event.stopPropagation(); close() } }}>
    {props.isRange && rangeField === undefined ? <TabButton isSelected={Boolean(props.isSelected)} {...triggerProps}>Custom</TabButton> : <>
      <label className="dropdown-field-label" htmlFor={`${id}-trigger`}>{label}</label>
      <DropdownTrigger id={`${id}-trigger`} size="medium" leadingIcon={calendarIcon} state={fieldState} aria-label={`${label}: ${fieldLabel}`} {...triggerProps}>
        <span className="dropdown-value">{value.start === today && rangeField === undefined ? `Today, ${fieldLabel}` : fieldLabel}</span>
      </DropdownTrigger>
    </>}
    {isOpen && <div id={id} ref={popup} popover="manual" data-anchored-popover="" role="dialog" aria-labelledby={`${id}-label`} className="date-picker-panel">
      <div><span className="date-picker-title" id={`${id}-label`}>{label}</span>{helper && <p className="date-picker-helper">{helper}</p>}</div>
      <div className="date-picker-header">
        <div className="date-picker-heading" aria-live="polite">
          <Button appearance="ghost" aria-label={`Choose month, ${monthLabel.format(month)}`} aria-pressed={isMonthView} onClick={() => switchView('month')}>{monthLabel.format(month)}</Button>
          <Button appearance="ghost" aria-label={`Choose year, ${year}`} aria-pressed={isYearView} onClick={() => switchView('year')}>{year}</Button>
        </div>
        <div className="date-picker-navigation">
          <Button isIconOnly appearance="ghost" className="date-picker-previous" leadingIcon={chevron} aria-label={`Previous ${periodNames[shownView]}`} onClick={() => changePeriod(-1)} />
          <Button isIconOnly appearance="ghost" leadingIcon={chevron} aria-label={`Next ${periodNames[shownView]}`} disabled={localDateValue(nextPeriod) > latestDate} onClick={() => changePeriod(1)} />
        </div>
      </div>
      {shownView === 'day' ? <div className="date-picker-grid" role="group" aria-label="Calendar dates" onKeyDown={handleGridKey}>
        {weekdays.map(day => <span aria-hidden="true" className="interaction-muted" key={day}>{day}</span>)}
        {dates.map(date => {
          const day = localDateValue(date)
          const inMonth = date.getMonth() === month.getMonth()
          const isEndpoint = day === shownDraft.start || day === shownDraft.end
          const isBetween = day > shownDraft.start && day < shownDraft.end
          return <Button key={day} data-date={day} data-outside-month={!inMonth || undefined} tabIndex={day === focused ? 0 : -1}
            hierarchy={isEndpoint ? 'primary' : 'secondary'} appearance={isEndpoint ? 'filled' : 'ghost'} data-in-range={isBetween || undefined}
            disabled={day > latestDate} aria-label={longDate.format(date)} aria-current={day === today ? 'date' : undefined} aria-pressed={isEndpoint || isBetween}
            onClick={() => selectDay(date)}>{date.getDate()}</Button>
        })}
      </div> : <div className="date-picker-periods" data-view={shownView} role="group" aria-label={isMonthView ? 'Months' : 'Years'} onKeyDown={handlePeriodKey}>
        {periods.map(date => {
          const period = localDateValue(date)
          const prefix = period.slice(0, isMonthView ? 7 : 4)
          const isSelected = selectedDate.startsWith(prefix)
          return <Button key={period} hierarchy={isSelected ? 'primary' : 'secondary'} appearance={isSelected ? 'filled' : 'ghost'}
            aria-label={isMonthView ? `${monthLabel.format(date)} ${year}` : undefined} aria-current={today.startsWith(prefix) ? 'date' : undefined}
            aria-pressed={isSelected} disabled={period > latestDate} tabIndex={date === periodTabStop ? 0 : -1} onClick={() => selectPeriod(date)}>
            {isMonthView ? shortMonthLabel.format(date) : date.getFullYear()}
          </Button>
        })}
      </div>}
      <div className="date-picker-actions"><Button appearance="ghost" disabled={today > latestDate} onClick={goToToday}>{isYearView ? 'This year' : isMonthView ? 'This month' : 'Today'}</Button>
        <div><Button onClick={close}>Cancel</Button><Button hierarchy="primary" disabled={!shownDraft.start || !shownDraft.end || shownDraft.end > latestDate} onClick={apply}>Apply</Button></div>
      </div>
    </div>}
  </div>
}
