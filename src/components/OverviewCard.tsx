import { useId, type ReactNode } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { useDemoScenario } from './demoScenarios'
import { SectionCard } from './SectionCard'
import alertIcon from '../assets/stock-alert-circle.svg'
import retryIcon from '../assets/stock-refresh-ccw-01.svg'

type Props = {
  title: string
  icon: string
  headingId?: string
  hasDemoScenarios?: boolean
} & (
  | { error?: never; badge: string; isPositive?: boolean; children: ReactNode }
  | { error: { message?: string; onRetry: () => void; isRetrying?: boolean }; badge?: never; isPositive?: never; children?: never }
)

export function OverviewCard({ title, icon, badge, headingId, hasDemoScenarios = false, isPositive = false, children, error: loadError }: Props) {
  const cardId = useId()
  const [demo, resetDemo] = useDemoScenario(title, 'Couldn’t load|Retrying', { isVisible: hasDemoScenarios, targetId: cardId })
  const error: Props['error'] = demo ? { onRetry: resetDemo, isRetrying: demo === 'Retrying' } : loadError
  const Title = headingId ? 'h3' : 'span'
  return <SectionCard id={cardId} className="overview-card" aria-labelledby={headingId}>
    <div className="card-title">
      <div><img className="icon" src={icon} alt="" /><Title id={headingId} className="card-title-label" title={title}>{title}</Title></div>
      {!error && <Badge tone={isPositive ? 'success' : 'neutral'}>{badge}</Badge>}
    </div>
    {error ? <div className="overview-card-error">
      <span className="overview-card-error-message" role="alert"><img src={alertIcon} alt="" />{error.message ?? 'Couldn’t load'}</span>
      <span className="overview-card-error-value" aria-hidden="true">—</span>
      <Button appearance="ghost" leadingIcon={retryIcon} disabled={error.isRetrying} onClick={error.onRetry}>
        {error.isRetrying ? 'Retrying…' : 'Retry'}
      </Button>
    </div> : children}
  </SectionCard>
}
