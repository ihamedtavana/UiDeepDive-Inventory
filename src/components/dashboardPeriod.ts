import { dateFromValue, dateLabel } from './dateValues'

export type DateRange = { start: string; end: string }

const dashboardDate = '2026-10-31'
const presetStarts = { Today: dashboardDate, '7 days': '2026-10-25', '30 days': '2026-10-02', '90 days': '2026-08-03' }

export type PresetPeriod = keyof typeof presetStarts
export type Period = PresetPeriod | DateRange
export const presetPeriods = Object.keys(presetStarts) as PresetPeriod[]

export function periodRange(period: Period): DateRange {
  return typeof period === 'string' ? { start: presetStarts[period], end: dashboardDate } : period
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

export function periodRangeLabel(period: Period, withYear = false) {
  const { start, end } = periodRange(period)
  const spansYears = start.slice(0, 4) !== end.slice(0, 4)
  const format = withYear && typeof period !== 'string' || spansYears ? dateLabel : (value: string) => shortDate.format(dateFromValue(value))
  const label = start === end ? format(start) : `${format(start)} - ${format(end)}`
  return withYear && typeof period === 'string' ? `${label}, ${dashboardDate.slice(0, 4)}` : label
}
