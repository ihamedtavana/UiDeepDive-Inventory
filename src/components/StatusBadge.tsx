export type StatusTone = 'error' | 'warning' | 'success' | 'brand' | 'neutral'

export function StatusBadge({ tone, title }: { tone: StatusTone; title?: string }) {
  return <span className={`status status--${tone}`} aria-hidden="true" title={title} />
}
