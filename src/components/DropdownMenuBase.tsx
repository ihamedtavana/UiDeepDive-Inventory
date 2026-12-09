import './Dropdown.css'
import type { ReactNode } from 'react'

export function DropdownMenuBase({ id, labelId, label, isRequired, children }: { id: string; labelId?: string; label?: string; isRequired?: boolean; children: ReactNode }) {
  return <div id={id} role="listbox" aria-labelledby={labelId} aria-label={label} aria-required={isRequired || undefined} className="dropdown-menu-base">{children}</div>
}
