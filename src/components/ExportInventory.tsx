import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useDemoScenario } from './demoScenarios'
import { AddStockDrawer } from './AddStockDrawer'
import { Button } from './Button'
import { DatePicker } from './DatePicker'
import { ExportReadyIllustration } from './ExportReadyIllustration'
import { FocusRing } from './FocusRing'
import { SuccessCheckIllustration } from './SuccessCheckIllustration'
import { OverlayHeader } from './OverlayHeader'
import { StockCallout } from './StockCallout'
import { createInventoryExport, downloadInventory, exportData, exportFormats, exportSections, inventoryExportName, type ExportFile, type ExportFormat, type ExportSection } from './inventoryExport'
import { periodRange, periodRangeLabel, type DateRange, type Period } from './dashboardPeriod'
import { localDateValue } from './dateValues'
import type { StockDelivery } from './stockInventory'
import closeIcon from '../assets/overlay-close.svg'
import csvIcon from '../assets/export-csv.svg'
import excelIcon from '../assets/export-excel.svg'
import pdfIcon from '../assets/export-pdf.svg'
import downloadIcon from '../assets/export-action.svg'
import doneIcon from '../assets/movement-submit.svg'
import retryIcon from '../assets/export-retry.svg'
import packageIcon from '../assets/export-progress-package.svg'
import progressArc from '../assets/export-progress-arc.svg?raw'
import readyStep from '../assets/export-step-done.svg'
import nextStep from '../assets/export-step-next.svg'
import selectedIcon from '../assets/export-selection-check.svg'
import mixedIcon from '../assets/export-selection-minus.svg'
import styles from './AddStockPanel.module.css'
import './InventoryInteractions.css'
import './InventoryFlows.css'

const formats = {
  CSV: { description: 'Raw rows, UTF-8', icon: csvIcon },
  Excel: { description: 'One sheet per section', icon: excelIcon },
  PDF: { description: 'Print-ready report', icon: pdfIcon },
}
const initialSections = exportSections.filter(section => section !== 'Shipments on road')
const sectionGroups: { label: string; sections: ExportSection[] }[] = [
  { label: 'Overview KPIs & shelves', sections: ['Overview KPIs', 'Warehouse overview & shelves'] },
  { label: 'Needs restock & movements', sections: ['Needs restock', 'Inventory movement', 'Recent stock movements'] },
  { label: 'Shipments on road', sections: ['Shipments on road'] },
  { label: 'Products', sections: ['Products'] },
]
const paperSections: ExportSection[][] = [
  ['Overview KPIs'], ['Warehouse overview & shelves'], ['Needs restock'], ['Inventory movement', 'Recent stock movements'], ['Products', 'Shipments on road'],
]
const progressPath = progressArc.match(/\sd="([^"]+)"/)?.[1]
const assemblyDuration = 2800
const countFormat = new Intl.NumberFormat('en-US')
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
type ExportState = 'configure' | 'generating' | 'ready' | 'downloaded' | 'failed'
type ExportJob = { name: string; started: number; productCount?: number; steps: string[]; elapsed?: number }

export function ExportInventory({ isOpen, warehouse, period, deliveries, onBackgroundReady, onClose }: { isOpen: boolean; warehouse: string; period: Period; deliveries: StockDelivery[]; onBackgroundReady: () => void; onClose: () => void }) {
  const id = useId()
  const selectAll = useRef<HTMLInputElement>(null)
  const runVersion = useRef(0)
  const clock = useRef<number | undefined>(undefined)
  const open = useRef(isOpen)
  const [format, setFormat] = useState<ExportFormat>('CSV')
  const [sections, setSections] = useState<ExportSection[]>(initialSections)
  const [customRange, setCustomRange] = useState<DateRange>()
  const [currentState, setState] = useState<ExportState>('configure')
  const [currentJob, setJob] = useState<ExportJob>()
  const [currentProgress, setProgress] = useState(0)
  const [currentFile, setFile] = useState<ExportFile>()
  const [currentDownloadedAt, setDownloadedAt] = useState('')
  const [currentFailure, setFailure] = useState('')

  const [demo, resetDemo] = useDemoScenario('Export inventory', 'Configuring export|Generating export|Export ready|Download started|Export failed|Download unavailable', { scope: id, isVisible: isOpen })
  const state: ExportState = demo === 'Configuring export' ? 'configure' : demo === 'Generating export' ? 'generating' : demo === 'Export ready' || demo === 'Download unavailable' ? 'ready' : demo === 'Download started' ? 'downloaded' : demo === 'Export failed' ? 'failed' : currentState
  const isGenerating = state === 'generating'
  const isDownload = state === 'downloaded'
  const isComplete = (state === 'ready' || isDownload) && Boolean(demo || currentFile)
  const isFailed = state === 'failed'
  const isConfigure = state === 'configure' || isFailed
  const exportPeriod = customRange ?? period
  const previewName = demo ? inventoryExportName(format, warehouse, exportPeriod) : ''
  const job = demo ? { name: previewName, started: Date.now(), elapsed: 1000, productCount: 12, steps: ['Products', 'Packaging file'] } : currentJob
  const file = demo && isComplete ? { name: previewName, blob: new Blob(), format, sections: sections.length } : currentFile
  const progress = demo === 'Generating export' ? 60 : currentProgress
  const downloadedAt = demo ? timeFormat.format(new Date()) : currentDownloadedAt
  const failure = demo === 'Export failed' ? 'We couldn’t prepare your file. Try exporting again.' : demo === 'Download unavailable' ? 'We couldn’t start the download. Try again.' : currentFailure
  const data = isOpen && isConfigure ? exportData(warehouse, exportPeriod, deliveries) : []
  const sectionCount = `${sections.length} of ${exportSections.length} selected`
  const currentStep = job ? Math.min(job.steps.length - 1, Math.floor(progress / 100 * job.steps.length)) : 0
  const activePaperRow = Math.min(paperSections.length - 1, Math.floor(progress / 100 * paperSections.length))
  const stepLabel = job?.steps[currentStep] ?? 'Preparing export'

  useLayoutEffect(() => { open.current = isOpen }, [isOpen])
  useEffect(() => () => { runVersion.current += 1; window.clearInterval(clock.current) }, [])
  useLayoutEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = sections.length > 0 && sections.length < exportSections.length
  }, [isOpen, sections, state])
  useEffect(() => {
    if (isOpen && currentState !== 'configure') document.getElementById(id)?.focus({ preventScroll: true })
  }, [id, isOpen, currentState])

  function run() {
    if (demo) { resetDemo(); return }
    if (!sections.length || isGenerating) return
    setProgress(0)
    setFailure('')
    setFile(undefined)
    const version = ++runVersion.current
    const selected = data.filter(section => sections.includes(section.name))
    const started = Date.now()
    const nextJob = {
      started, name: inventoryExportName(format, warehouse, exportPeriod),
      productCount: selected.find(section => section.name === 'Products')?.rows.length,
      steps: [...sectionGroups.filter(group => group.sections.some(section => sections.includes(section))).map(group => group.label), 'Packaging file'],
    }
    setJob(nextJob)
    setState('generating')
    const duration = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : assemblyDuration
    clock.current = window.setInterval(() => setProgress(Math.min(96, Math.round((Date.now() - started) / assemblyDuration * 100))), 80)
    const work = createInventoryExport(format, warehouse, exportPeriod, selected)
    const presentation = new Promise<void>(resolve => window.setTimeout(resolve, duration))
    void Promise.all([work, presentation]).then(([result]) => {
      if (version !== runVersion.current) return
      setJob({ ...nextJob, elapsed: Date.now() - started })
      setFile(result)
      setState('ready')
      if (!open.current) onBackgroundReady()
    }).catch(() => {
      if (version !== runVersion.current) return
      setFailure(`The ${format} file couldn’t be generated. Your selection is kept.`)
      setState('failed')
    }).finally(() => {
      if (version === runVersion.current) window.clearInterval(clock.current)
    })
  }

  function download() {
    if (demo) { resetDemo(); return }
    if (!file) return
    try {
      downloadInventory(file)
      setDownloadedAt(timeFormat.format(new Date()))
      setFailure('')
      setState('downloaded')
    } catch {
      setFailure('The download couldn’t start. Try downloading the file again.')
    }
  }

  function exportAnother() {
    if (demo) { resetDemo(); return }
    setFile(undefined)
    setJob(undefined)
    setFailure('')
    setDownloadedAt('')
    setState('configure')
    document.getElementById(id)?.focus({ preventScroll: true })
  }

  function renderProgressTile(isSmall = false) {
    return <span className="export-icon-tile" data-size={isSmall ? 'small' : undefined} data-status="current">
      <img src={packageIcon} alt="" />
      <svg className="export-step-arc" viewBox="0 0 41 41" aria-hidden="true"><path d={progressPath} pathLength="1" /></svg>
    </span>
  }

  const sizeLabel = file && (file.blob.size < 1024 * 1024
    ? `${Math.max(1, Math.round(file.blob.size / 1024))} KB`
    : `${(file.blob.size / (1024 * 1024)).toFixed(1)} MB`)

  if (!isOpen) return null
  return <AddStockDrawer titleId={id} variant="modal" className="inventory-flow-modal export-modal" isBusy={false} onClose={onClose} resizeKey={state}>{close => <>
    <OverlayHeader id={id} title="Export inventory" closeIcon={closeIcon} onClose={close} />
    <div className={`${styles.body} interaction-body export-body`} data-state={state} key={state === 'failed' ? 'configure' : state}>
      {isComplete && file ? <>
        <div className="interaction-success export-success" role="status">
          {isDownload ? <SuccessCheckIllustration /> : <ExportReadyIllustration />}
          <strong>{isDownload ? 'Download started' : 'Your export is ready'}</strong>
          <span>{isDownload ? `Today, ${downloadedAt}` : `Generated in ${Math.max(1, Math.round((job?.elapsed ?? 0) / 1000))} s. Download the file to save a copy.`}</span>
        </div>
        <div className="export-file interaction-panel interaction-split">
          <span className="export-icon-tile"><img src={csvIcon} alt="" /></span>
          <div className="interaction-stack export-file-name"><strong>{file.name}</strong>
            <span className="interaction-muted">{[sizeLabel, file.format, `${file.sections} sections`, job?.productCount !== undefined ? `${countFormat.format(job.productCount)} products` : undefined].filter(Boolean).join(' · ')}</span>
          </div>
          <Button leadingIcon={downloadIcon} onClick={download}>{isDownload ? 'Download again' : 'Download'}</Button>
        </div>
        {failure && <StockCallout title="Download unavailable">{failure}</StockCallout>}
      </> : isGenerating && job ? <>
        <div className="export-generating" role="status">
          <div className="export-generating-paper" aria-hidden="true">
            <span />
            {paperSections.map((group, index) => <i key={group[0]} data-active={index === activePaperRow || undefined} style={{ animationDelay: `${200 + index * 450}ms` }} />)}
          </div>
          <span>{stepLabel === 'Products' && job.productCount !== undefined ? `Collecting ${countFormat.format(job.productCount)} products` : stepLabel}</span>
        </div>
        <section className="interaction-panel export-progress-panel" aria-label="Export progress">
          <div className="interaction-inline">
            {renderProgressTile()}
            <div className="interaction-stack export-file-name"><strong>{job.name}</strong><span className="interaction-muted">{format} · {sections.length} sections</span></div>
            <strong>{progress}%</strong>
          </div>
          <div className="export-progress" role="progressbar" aria-label="Generating export" aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
          <ol className="export-steps">{job.steps.map((step, index) => <li key={step} data-status={index < currentStep ? 'done' : index === currentStep ? 'current' : 'next'} aria-current={index === currentStep ? 'step' : undefined}>
            {index === currentStep ? renderProgressTile(true) : <span className="export-icon-tile" data-size="small" data-status={index < currentStep ? 'done' : undefined}><img src={index < currentStep ? readyStep : nextStep} alt="" /></span>}
            {step}
          </li>)}</ol>
        </section>
        <StockCallout tone="info" title="You can close this window">We’ll keep generating in the background and notify you when the file is ready.</StockCallout>
      </> : <>
        <fieldset className="export-field"><legend>Format</legend><div className="interaction-grid interaction-grid--three export-formats">
          {exportFormats.map(option => <label key={option} className="export-format">
            <input type="radio" className="export-choice-input" name={`${id}-format`} checked={format === option} onChange={() => setFormat(option)} />
            <span className="interaction-split"><span className="export-icon-tile" data-size="small"><img src={formats[option].icon} alt="" /></span>
              <span className="export-format-indicator" aria-hidden="true">{format === option && <img src={selectedIcon} alt="" />}</span></span>
            <div className="interaction-stack"><strong>{option}</strong><span className="interaction-muted">{formats[option].description}</span></div>
            <FocusRing />
          </label>)}
        </div></fieldset>
        {isFailed && <StockCallout title="Export failed">{failure}</StockCallout>}
        <div className="interaction-field export-date-field">
          <DatePicker isRange label="Date range" fieldValue={`${periodRangeLabel(exportPeriod, true)} (${typeof exportPeriod === 'string' ? exportPeriod.toLowerCase() : 'custom'})`}
            helper="Select a start and end date." value={periodRange(exportPeriod)} latestDate={localDateValue(new Date())} onChange={setCustomRange} />
          <span className="interaction-muted">Changes here apply to this export.</span>
        </div>
        <fieldset className="export-field"><legend>Sections to include <span className="interaction-muted">{sectionCount}</span></legend>
          <div className="export-checklist">
            <label><input ref={selectAll} type="checkbox" className="export-choice-input" checked={sections.length === exportSections.length} onChange={() => setSections(sections.length === exportSections.length ? [] : [...exportSections])} />
              <span className="export-checkbox" aria-hidden="true"><img src={sections.length === exportSections.length ? selectedIcon : mixedIcon} alt="" /></span><strong>Select all</strong><FocusRing /></label>
            {data.map(section => <label key={section.name}><input type="checkbox" className="export-choice-input" checked={sections.includes(section.name)} onChange={() => setSections(current => current.includes(section.name) ? current.filter(item => item !== section.name) : [...current, section.name])} />
              <span className="export-checkbox" aria-hidden="true"><img src={selectedIcon} alt="" /></span><span>{section.name}</span><small className="interaction-muted">{countFormat.format(section.rows.length)} {section.name === 'Products' ? 'products' : section.name === 'Shipments on road' ? 'shipments' : section.name === 'Warehouse overview & shelves' ? 'shelves' : section.name === 'Needs restock' ? 'SKUs' : 'rows'}</small><FocusRing /></label>)}
          </div>
        </fieldset>
      </>}
    </div>
    <footer className={styles.footer}>
      <span className={styles.footerHint}>{isGenerating && job ? `Started ${timeFormat.format(job.started)}` : isDownload ? 'Need another format? Export again.' : isComplete ? '' : isFailed ? 'Try a smaller range or CSV if it keeps failing.' : sectionCount}</span>
      {isComplete ? <>
        <Button size="medium" onClick={exportAnother}>Export another</Button>
        <Button hierarchy="primary" size="medium" leadingIcon={isDownload ? doneIcon : downloadIcon} onClick={isDownload ? close : download}>{isDownload ? 'Done' : 'Download'}</Button>
      </> : <>
        <Button size="medium" onClick={close}>{isGenerating ? 'Run in background' : 'Cancel'}</Button>
        <Button hierarchy="primary" size="medium" leadingIcon={isGenerating ? undefined : isFailed ? retryIcon : downloadIcon} aria-busy={isGenerating || undefined} disabled={isGenerating || !sections.length} onClick={run}>
          {isGenerating ? <><span className={styles.spinner} aria-hidden="true" />Generating…</> : isFailed ? 'Try again' : `Export ${format}`}
        </Button>
      </>}
    </footer>
  </>}</AddStockDrawer>
}
