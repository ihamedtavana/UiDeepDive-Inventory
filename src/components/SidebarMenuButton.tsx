import type { ReactNode } from 'react'
import { useId } from 'react'
import { StatusBadge, type StatusTone } from './StatusBadge'
type Props = { children: ReactNode; id?: string; icon?: string; detail?: string; isSelected?: boolean; isCollapsed?: boolean; isHoverPreview?: boolean; href?: string; onClick?: () => void; status?: StatusTone }
export function SidebarMenuButton({ children, id, icon, detail, isSelected = false, isCollapsed = false, isHoverPreview = false, status, href, onClick }: Props) {
  const Tag = href ? 'a' : onClick ? 'button' : 'div'
  const statusId = useId()
  const statusLabel = status === 'error' ? 'Out Of Stock' : status === 'warning' ? 'Low Stock' : status === 'success' ? 'In Stock' : undefined
  return <Tag id={id} href={href} onClick={onClick} type={!href && onClick ? 'button' : undefined} className={`sidebar-menu-button${isSelected ? ' is-selected' : ''}${isCollapsed ? ' is-collapsed' : ''}`} data-hover-preview={isHoverPreview || undefined} aria-current={isSelected ? 'page' : undefined} aria-describedby={statusLabel ? statusId : undefined} title={isCollapsed && typeof children === 'string' ? children : undefined} aria-label={isCollapsed && typeof children === 'string' ? `${children}${detail ? ` ${detail}` : ''}` : undefined}>
    {icon && <span className="sidebar-menu-icon" style={{ maskImage: `url("${icon}")` }} aria-hidden="true" />}
    {status && <><StatusBadge tone={status} title={statusLabel} />{statusLabel && <span id={statusId} hidden>{statusLabel}</span>}</>}
    <span className="menu-label" aria-hidden={isCollapsed || undefined}>{children}</span>{detail && (!isCollapsed || status) && <span className="menu-detail">{detail}</span>}
  </Tag>
}
