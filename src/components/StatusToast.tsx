import { useEffect, useRef } from 'react'
import { Button } from './Button'
import { StockCallout } from './StockCallout'
import './InventoryInteractions.css'

export function StatusToast({ title, description, tone = 'success', action, onAction, onDismiss }: { title: string; description: string; tone?: 'success' | 'info' | 'error'; action?: string; onAction?: () => void; onDismiss: () => void }) {
  const latestDismiss = useRef(onDismiss)
  useEffect(() => { latestDismiss.current = onDismiss }, [onDismiss])
  useEffect(() => {
    const timer = window.setTimeout(() => latestDismiss.current(), 9000)
    return () => window.clearTimeout(timer)
  }, [title])
  return <aside className="inventory-toast" aria-label="Status notification"><StockCallout title={title} tone={tone} action={action} onAction={onAction}>{description}</StockCallout>
    <Button appearance="ghost" isIconOnly aria-label="Dismiss status notification" onClick={onDismiss}>×</Button>
  </aside>
}
