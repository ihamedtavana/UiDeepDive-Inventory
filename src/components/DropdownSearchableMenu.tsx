import type { ReactNode, Ref } from 'react'
import { EmptyState } from './EmptyState'
import type { EmptyStateIcon } from './emptyIllustrations'
import { FocusRing } from './FocusRing'

type DropdownSearchableMenuProps = {
  searchRef: Ref<HTMLInputElement>
  variant: 'default' | 'catalog'
  placeholder: string
  query: string
  listId: string
  activeOptionId?: string
  empty?: { icon: EmptyStateIcon; title: string; description?: string }
  footer?: ReactNode
  onQueryChange: (query: string) => void
  children: ReactNode
}

export function DropdownSearchableMenu({ searchRef, variant, placeholder, query, listId, activeOptionId, empty, footer, onQueryChange, children }: DropdownSearchableMenuProps) {
  return <>
    <label className="dropdown-search">
      <span className="icon dropdown-search-icon" data-variant={variant} aria-hidden="true" />
      <input ref={searchRef} type="search" aria-label={placeholder.replace(/…$/, '')}
        aria-controls={listId} aria-activedescendant={activeOptionId}
        placeholder={placeholder} value={query} onChange={event => onQueryChange(event.target.value)} />
      <FocusRing />
    </label>
    {children}
    {empty && <div className="dropdown-no-results"><EmptyState size="compact" {...empty} /></div>}
    {footer && <div className="dropdown-footer">{footer}</div>}
  </>
}
