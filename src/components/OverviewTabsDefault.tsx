import { useDashboardLayout } from './useDashboardLayout'
import { useEffect, useId, useRef, useState } from 'react'
import { Button } from './Button'
import { ExportInventory } from './ExportInventory'
import { StatusToast } from './StatusToast'
import { useDemoScenario } from './demoScenarios'
import { SyncStatus } from './SyncStatus'
import { Tab } from './Tab'
import { TabButton } from './TabButton'
import { DatePicker } from './DatePicker'
import { localDateValue } from './dateValues'
import { periodRange, periodRangeLabel, presetPeriods, type Period } from './dashboardPeriod'
import calendar from '../assets/top1_imgCalendar.svg'
import upload from '../assets/top1_imgUpload01.svg'
import type { StockDelivery } from './stockInventory'

export function OverviewTabsDefault({ period, onSelect, warehouse, deliveries = [], onSync }: { period: Period; onSelect: (period: Period) => void; warehouse: string; deliveries?: StockDelivery[]; onSync?: () => void }) {
  const layout = useDashboardLayout()
  const isMobile = layout === 'mobile'
  const timer = useRef<number | undefined>(undefined)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [hasSynced, setHasSynced] = useState(false)
  const [toast, setToast] = useState<'export' | 'sync'>()
  const syncId = useId()
  const [demo, resetDemo] = useDemoScenario('Inventory sync', 'Syncing|Sync failed|Inventory synced|Export ready notification', { targetId: syncId })
  const activeToast = demo === 'Inventory synced' ? 'sync' : demo === 'Export ready notification' ? 'export' : toast
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const date = <div className="date-range"><img className="icon" src={calendar} alt="" /><span>{periodRangeLabel(period)}</span></div>
  const isCustom = typeof period !== 'string'
  const tabs = <Tab label="Date range">
    {presetPeriods.map(preset => <TabButton key={preset} isSelected={period === preset} onClick={() => onSelect(preset)}>{preset}</TabButton>)}
    {layout === 'desktop' ? <DatePicker isRange isSelected={isCustom} label="Custom date range" helper="Select a start and end date."
      value={periodRange(period)} latestDate={localDateValue(new Date())} alignment="end" onChange={onSelect} />
      : <TabButton isSelected={isCustom} isDisabled>Custom</TabButton>}
  </Tab>
  const exportButton = <Button size="medium" className="export-button" aria-haspopup="dialog" onClick={() => setIsExportOpen(true)}><img className="icon" src={upload} alt="" />Export</Button>
  return <section className="overview-tabs" aria-label="Overview controls">
    <div className="overview-heading"><h2>{warehouse}</h2><Button id={syncId} appearance="ghost" className="overview-sync-button" aria-label="Sync inventory" disabled={isSyncing || demo === 'Syncing'} onClick={() => {
      if (demo) { resetDemo(); return }
      setIsSyncing(true)
      timer.current = window.setTimeout(() => { onSync?.(); setIsSyncing(false); setHasSynced(true); setToast('sync') }, 420)
    }}><SyncStatus state={isSyncing || demo === 'Syncing' ? 'Syncing' : demo === 'Sync failed' ? 'Failed' : 'Synced'} label={isSyncing || demo === 'Syncing' || demo === 'Sync failed' ? undefined : hasSynced ? 'Synced just now' : 'Synced 2 min ago'} /></Button></div>
    {isMobile ? <div className="overview-controls mobile-date-controls">
      <div className="mobile-date-row">{date}{exportButton}</div>
      {tabs}
    </div> : <div className="overview-controls">
      <div className="date-controls">{date}<span className="vertical-divider" />{tabs}</div>
      {exportButton}
    </div>}
    <ExportInventory isOpen={isExportOpen} warehouse={warehouse} period={period} deliveries={deliveries} onClose={() => setIsExportOpen(false)} onBackgroundReady={() => setToast('export')} />
    {activeToast && <StatusToast title={activeToast === 'export' ? 'Your export is ready' : 'Inventory synced'} description={activeToast === 'export' ? 'Open Export to download your file.' : `${warehouse} is up to date.`}
      action={activeToast === 'export' ? 'Open export' : undefined} onAction={() => { if (demo) resetDemo(); setIsExportOpen(true); setToast(undefined) }} onDismiss={() => { if (demo) resetDemo(); else setToast(undefined) }} />}
  </section>
}
