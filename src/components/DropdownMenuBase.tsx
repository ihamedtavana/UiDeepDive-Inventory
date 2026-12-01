import './Dropdown.css'
import type { ReactNode } from 'react'

export function DropdownMenuBase({ id, labelId, label, children }: { id: string; labelId?: string; label?: string; children: ReactNode }) {
  return <div id={id} role="listbox" aria-labelledby={labelId} aria-label={label} className="dropdown-menu-base">{children}</div>
}
