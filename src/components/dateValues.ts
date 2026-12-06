export function localDateValue(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(value => String(value).padStart(2, '0')).join('-')
}

export function dateFromValue(value: string) {
  return new Date(`${value}T12:00:00`)
}

export function dateLabel(value: string) {
  return dateFromValue(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
