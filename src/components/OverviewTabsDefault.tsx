import { useDashboardLayout } from './useDashboardLayout'
import { Badge } from './Badge'
import { Button } from './Button'
import { Tab } from './Tab'
import type { Period } from './Tab'
import calendar from '../assets/top1_imgCalendar.svg'
import upload from '../assets/top1_imgUpload01.svg'
import { useEffect, useRef, useState } from 'react'
import { CustomDateRange } from './CustomDateRange'
import type { DateRange } from './CustomDateRange'

export function OverviewTabsDefault({ period, onSelect, warehouse, customRange, onCustomRange }: { period: Period; onSelect: (period: Period) => void; warehouse: string; customRange: DateRange | null; onCustomRange: (range: DateRange | null) => void }) {
  const isMobile = useDashboardLayout() === 'mobile'
  const ranges: Record<Period, string> = { Today: 'Oct 31', '7 days': 'Oct 25 - Oct 31', '30 days': 'Oct 2 - Oct 31', '90 days': 'Aug 3 - Oct 31' }
  const [isOpen, setIsOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!isOpen) return; const close = (event: PointerEvent) => { if (!wrapper.current?.contains(event.target as Node)) setIsOpen(false) }; document.addEventListener('pointerdown', close); return () => document.removeEventListener('pointerdown', close) }, [isOpen])
  useEffect(() => { if (!isOpen) return; const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { setIsOpen(false); wrapper.current?.querySelector<HTMLButtonElement>('.tab-button:last-child')?.focus() } }; document.addEventListener('keydown', onKeyDown); return () => document.removeEventListener('keydown', onKeyDown) }, [isOpen])
  const close = () => { setIsOpen(false); wrapper.current?.querySelector<HTMLButtonElement>('.tab-button:last-child')?.focus() }
  const format = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const date = <div className="date-range"><img className="icon" src={calendar} alt="" /><span>{customRange ? `${format(customRange.start)} - ${format(customRange.end)}` : ranges[period]}</span></div>
  const tabs = <Tab selected={customRange ? 'Custom' : period} onSelect={value => { onCustomRange(null); onSelect(value); setIsOpen(false) }} onCustom={() => setIsOpen(open => !open)} />
  const panel = isOpen && <CustomDateRange value={customRange ?? { start: '2026-10-02', end: '2026-10-31' }} onCancel={close} onApply={value => { onCustomRange(value); close() }} />
  const exportButton = <Button size="medium" className="export-button"><img className="icon" src={upload} alt="" />Export</Button>
  return <section className="overview-tabs" aria-label="Overview controls">
    <div className="overview-heading"><h2>{warehouse}</h2><Badge>Synced 2 min ago</Badge></div>
    {isMobile ? <div className="overview-controls mobile-date-controls" ref={wrapper}>
      <div className="mobile-date-row">{date}{exportButton}</div>
      {tabs}{panel}
    </div> : <div className="overview-controls">
      <div className="date-picker-anchor" ref={wrapper}>
        <div className="date-controls">{date}<span className="vertical-divider" />{tabs}</div>
        {panel}
      </div>
      {exportButton}
    </div>}
  </section>
}
