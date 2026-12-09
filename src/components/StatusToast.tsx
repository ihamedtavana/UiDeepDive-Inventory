import { useEffect, useRef } from 'react'
import { StockCallout, type CalloutTone } from './StockCallout'
import './InventoryInteractions.css'

type Props = {
  title: string
  description?: string
  tone?: CalloutTone
  action?: string
  onAction?: () => void
  onDismiss: () => void
  placement?: 'fixed' | 'inline'
}

export function StatusToast({ title, description, tone = 'success', action, onAction, onDismiss, placement = 'fixed' }: Props) {
  const latestDismiss = useRef(onDismiss)
  useEffect(() => { latestDismiss.current = onDismiss }, [onDismiss])
  useEffect(() => {
    const timer = window.setTimeout(() => latestDismiss.current(), 9000)
    return () => window.clearTimeout(timer)
  }, [title])
  return <aside className="inventory-toast" data-placement={placement} aria-label="Status notification">
    <StockCallout style="Floating" title={title} tone={tone} action={action} onAction={onAction} onDismiss={onDismiss} dismissLabel="Dismiss status notification">
      {description}
    </StockCallout>
  </aside>
}
