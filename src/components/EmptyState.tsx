import type { ReactNode } from 'react'
import { EmptyIllustration } from './EmptyIllustration'
import type { EmptyIllustrationType } from './emptyIllustrations'
import bell from '../assets/iconBell.svg'
import './EmptyState.css'

type Props = {
  title: string
  description?: string
  actions?: ReactNode
} & (
  | { size?: 'default'; illustration: EmptyIllustrationType; motion?: 'animated' | 'static' }
  | { size: 'compact'; icon?: string }
)

export function EmptyState(props: Props) {
  const { title, description, actions } = props
  return <div className="empty-state" data-size={props.size ?? 'default'}>
    {props.size === 'compact' ? <span className="empty-art-tile empty-state-icon"><img src={props.icon ?? bell} alt="" /></span>
      : <EmptyIllustration type={props.illustration} motion={props.motion} />}
    <div className="empty-state-copy" role="status"><h3>{title}</h3>{description && <p>{description}</p>}</div>
    {actions && <div className="empty-state-actions">{actions}</div>}
  </div>
}
