import { Button } from './Button'
import chevron from '../assets/imgChevronRight.svg'

const periodNames = { day: 'month', month: 'year', year: '12 years' } as const
export type CalendarView = keyof typeof periodNames

type DatePickerHeaderProps = {
  view: CalendarView
  month: string
  year: number
  isNextDisabled: boolean
  onChangeView: (view: CalendarView) => void
  onChangePeriod: (step: number) => void
}

export function DatePickerHeader({ view, month, year, isNextDisabled, onChangeView, onChangePeriod }: DatePickerHeaderProps) {
  return <div className="date-picker-header">
    <div className="date-picker-heading" aria-live="polite">
      <Button appearance="ghost" aria-label={`Choose month, ${month}`} aria-pressed={view === 'month'} onClick={() => onChangeView('month')}>{month}</Button>
      <Button appearance="ghost" aria-label={`Choose year, ${year}`} aria-pressed={view === 'year'} onClick={() => onChangeView('year')}>{year}</Button>
    </div>
    <div className="date-picker-navigation">
      <Button isIconOnly appearance="ghost" className="date-picker-previous" leadingIcon={chevron} aria-label={`Previous ${periodNames[view]}`} onClick={() => onChangePeriod(-1)} />
      <Button isIconOnly appearance="ghost" leadingIcon={chevron} aria-label={`Next ${periodNames[view]}`} disabled={isNextDisabled} onClick={() => onChangePeriod(1)} />
    </div>
  </div>
}
