import { Button } from './Button'
import alert from '../assets/stock-alert-circle.svg'
import check from '../assets/auth/check-circle.svg'
import info from '../assets/auth/info-circle.svg'
import infoIcon from '../assets/design-system/callout-info.svg'
import successIcon from '../assets/design-system/callout-success.svg'
import warningIcon from '../assets/design-system/callout-warning.svg'
import closeIcon from '../assets/overlay-close.svg'
import styles from './AddStockPanel.module.css'
import calloutStyles from './StockCallout.module.css'

const icons = { error: alert, info: infoIcon, success: successIcon, warning: warningIcon }
export type CalloutTone = keyof typeof icons

type StockCalloutProps = {
  title: string
  children?: string
  tone?: CalloutTone
  variant?: 'stock' | 'design-system'
  style?: 'Inline' | 'Floating'
  action?: string
  actionLabel?: string
  hasAction?: boolean
  hasDescription?: boolean
  onAction?: () => void
  onDismiss?: () => void
  dismissLabel?: string
}

export function StockCallout({
  title, children, variant = 'stock', style, tone = variant === 'stock' && !style ? 'error' : 'info',
  action, actionLabel, hasAction = Boolean(action), hasDescription = Boolean(children), onAction, onDismiss, dismissLabel = 'Dismiss callout',
}: StockCalloutProps) {
  const isFloating = style === 'Floating'
  const role = tone === 'error' || tone === 'warning' ? 'alert' : 'status'
  if (variant === 'stock' && !style) {
    const icon = tone === 'success' ? check : tone === 'info' ? info : icons[tone]
    const toneClass = tone === 'error' ? undefined : styles[tone]
    return <div className={[styles.callout, toneClass].filter(Boolean).join(' ')} role={role}>
      <div><strong><img className="icon" src={icon} alt="" />{title}</strong>{hasDescription && <p>{children}</p>}</div>
      {hasAction && <Button aria-label={actionLabel} onClick={onAction}>{action ?? 'Action'}</Button>}
    </div>
  }

  const icon = icons[tone]
  return <div className={calloutStyles.callout} data-tone={tone} data-style={style ?? 'Inline'}>
    <div role={role}>
      <span className={calloutStyles.icon} aria-hidden="true" style={{ maskImage: `url("${icon}")` }} />
      <div><strong>{title}</strong>{hasDescription && <p>{children}</p>}</div>
    </div>
    {hasAction && <Button inert={!onAction} aria-label={actionLabel} onClick={onAction}>{action ?? 'Action'}</Button>}
    {isFloating && onDismiss && <Button className={calloutStyles.dismiss} appearance="ghost" isIconOnly aria-label={dismissLabel} onClick={onDismiss}>
      <img src={closeIcon} alt="" />
    </Button>}
  </div>
}
