import type { ReactNode } from 'react'
import { EmptyIllustration } from './EmptyIllustration'
import { emptyStateIcons, type EmptyIllustrationType, type EmptyStateIcon } from './emptyIllustrations'
import './EmptyState.css'

type Props = {
  title: string
  description?: string
  actions?: ReactNode
} & (
  | { size: 'compact'; icon: EmptyStateIcon; illustration?: never; motion?: never }
  | { size?: 'default'; illustration: EmptyIllustrationType; motion?: 'animated' | 'static'; icon?: never }
)

export function EmptyState(props: Props) {
  const { title, description, actions } = props
  const isError = props.illustration === 'error'
  return <div className="empty-state" data-size={props.size ?? 'default'} data-illustration={props.illustration}>
    {props.size === 'compact'
      ? <span className="empty-state-icon" aria-hidden="true"><img src={emptyStateIcons[props.icon]} alt="" /></span>
      : <EmptyIllustration type={props.illustration} motion={props.motion} />}
    <div className="empty-state-copy" role={isError ? 'alert' : 'status'}><h3>{title}</h3>{description && <p>{description}</p>}</div>
    {actions && <div className="empty-state-actions">{actions}</div>}
  </div>
}
