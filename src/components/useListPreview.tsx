import { useId, useState } from 'react'
import { Button } from './Button'

export function useListPreview<T>(items: readonly T[], limit: number, label: string) {
  const listId = useId()
  const [isExpanded, setIsExpanded] = useState(false)
  const toggle = items.length > limit && (
    <Button size="medium" className="list-preview-toggle" aria-controls={listId}
      aria-expanded={isExpanded} onClick={() => setIsExpanded(value => !value)}>
      {isExpanded ? 'Show fewer' : `Show all ${items.length}`} {label}
    </Button>
  )
  return { listId, items: isExpanded ? items : items.slice(0, limit), toggle }
}
