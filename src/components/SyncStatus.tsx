import { Badge } from './Badge'
import syncing from '../assets/sync-status-syncing.svg'
import failed from '../assets/sync-status-failed.svg'
import './InventoryLoading.css'

type Props = {
  state: 'Synced' | 'Syncing' | 'Failed'
  label?: string
  description?: string
}

export function SyncStatus({ state, label, description }: Props) {
  const icon = state === 'Syncing' ? syncing : state === 'Failed' ? failed : undefined
  const tone = state === 'Syncing' ? 'info' : state === 'Failed' ? 'error' : 'neutral'
  const defaultLabel = { Synced: 'Synced', Syncing: 'Syncing…', Failed: 'Sync failed' }[state]

  return <span className="sync-status" data-state={state} aria-live="polite" title={description}>
    <Badge tone={tone}>{icon && <img className="sync-status-icon" src={icon} alt="" />}{label ?? defaultLabel}</Badge>
  </span>
}
