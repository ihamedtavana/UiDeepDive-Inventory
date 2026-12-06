import type { ReactNode } from 'react'
export function Tab({ children, label }: { children: ReactNode; label: string }) {
  return <div className="tab" role="group" aria-label={label}>{children}</div>
}
