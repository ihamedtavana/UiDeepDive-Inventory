import { useEffect, useId, useRef, useState } from 'react'
import { AddStockDrawer } from './AddStockDrawer'
import { Badge } from './Badge'
import { Button } from './Button'
import { DatePicker } from './DatePicker'
import { Dropdown } from './Dropdown'
import { InputField } from './InputField'
import { MovementBox } from './MovementBox'
import { OverlayHeader } from './OverlayHeader'
import { StockCallout } from './StockCallout'
import { Tab } from './Tab'
import { TabButton } from './TabButton'
import { dateLabel, localDateValue } from './dateValues'
import { warehouseProducts } from './inventoryCatalog'
import { BIN_CAPACITY, inventoryBins, saveMovement, undoStockDelivery, units, UNDO_WINDOW, type MovementType, type StockDelivery } from './stockInventory'
import packageIcon from '../assets/imgPackage.svg'
import graphicsIcon from '../assets/catalog-option-graphics-cards.svg'
import processorIcon from '../assets/catalog-option-processors.svg'
import motherboardIcon from '../assets/catalog-option-motherboards.svg'
import ramIcon from '../assets/catalog-option-ram.svg'
import storageIcon from '../assets/catalog-option-storage.svg'
import supplyIcon from '../assets/catalog-option-power-supplies.svg'
import caseIcon from '../assets/catalog-option-pc-cases.svg'
import coolingIcon from '../assets/catalog-option-cooling-systems.svg'
import location from '../assets/filter-shelf.svg'
import hash from '../assets/stock-hash-02.svg'
import closeIcon from '../assets/overlay-close.svg'
import noteIcon from '../assets/movement-note.svg'
import previewArrow from '../assets/movement-preview-arrow.svg'
import transferArrow from '../assets/movement-transfer-arrow.svg'
import submitIcon from '../assets/movement-submit.svg'
import savingIcon from '../assets/movement-saving.svg'
import undoIcon from '../assets/movement-undo.svg'
import anotherIcon from '../assets/movement-another.svg'
import styles from './AddStockPanel.module.css'
import './InventoryInteractions.css'
import './InventoryFlows.css'

const typeLabels = { inbound: 'Inbound', outbound: 'Outbound', transfer: 'Transfer between bins' }
const productSearchPlaceholder = 'Search products, SKU or barcode…'
const productCategoryIcons = new Map([
  ['Graphics Cards', graphicsIcon], ['Processors', processorIcon], ['Motherboards', motherboardIcon], ['RAM', ramIcon],
  ['Storage', storageIcon], ['Power Supplies', supplyIcon], ['PC Cases', caseIcon], ['Cooling Systems', coolingIcon],
])
const productCategoryOrder = new Map([...productCategoryIcons.keys()].map((category, index) => [category, index]))
const referencePlaceholders = { inbound: 'PO-2026-…', outbound: 'Order #…', transfer: 'TRF-…' }

export function NewMovement({ warehouse, deliveries, initialSku, initialBin, initialType = 'inbound', onInventoryChange, onClose }: { warehouse: string; deliveries: StockDelivery[]; initialSku?: string; initialBin?: string; initialType?: MovementType; onInventoryChange: (value: StockDelivery[]) => void; onClose: () => void }) {
  const id = useId()
  const timer = useRef<number | undefined>(undefined)
  const today = localDateValue(new Date())
  const [type, setType] = useState(initialType)
  const [sku, setSku] = useState(initialSku ?? '')
  const [quantity, setQuantity] = useState('')
  const [source, setSource] = useState(initialType === 'inbound' ? '' : initialBin ?? '')
  const [destination, setDestination] = useState(initialType === 'inbound' ? initialBin ?? '' : '')
  const [reference, setReference] = useState('')
  const [hasEditedReference, setHasEditedReference] = useState(false)
  const [date, setDate] = useState(today)
  const [note, setNote] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [receipt, setReceipt] = useState<StockDelivery>()
  const [hasUndoExpired, setHasUndoExpired] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (!receipt) return
    document.getElementById(id)?.focus({ preventScroll: true })
    const expiry = window.setTimeout(() => setHasUndoExpired(true), Math.max(0, UNDO_WINDOW - (Date.now() - receipt.savedAt)))
    return () => window.clearTimeout(expiry)
  }, [id, receipt])

  const productOptions = warehouseProducts(warehouse)
    .filter(product => product.isActive !== false)
    .sort((a, b) => (productCategoryOrder.get(a.category) ?? productCategoryOrder.size) - (productCategoryOrder.get(b.category) ?? productCategoryOrder.size) || a.category.localeCompare(b.category))
    .map(product => ({
      value: product.stockId, label: product.name, suffix: product.sku, group: product.category,
      keywords: [product.category, product.barcode].filter(Boolean).join(' '), icon: productCategoryIcons.get(product.category) ?? packageIcon,
    }))
  const product = productOptions.find(item => item.value === sku)
  const productLabel = product && `${product.label} · ${product.suffix}`
  const bins = inventoryBins(deliveries, warehouse)
  const fromBin = bins.find(bin => bin.id === source)
  const toBin = bins.find(bin => bin.id === destination)
  const available = fromBin?.balances.get(sku) ?? 0
  const amount = Number(quantity)
  const hasSource = type !== 'inbound'
  const hasDestination = type !== 'outbound'
  const hasValidQuantity = Number.isSafeInteger(amount) && amount > 0
  const quantityError = quantity && !hasValidQuantity ? 'Enter a whole quantity greater than zero.' : hasSource && fromBin && amount > available ? `Only ${units(available)} available in ${source}.` : undefined
  const binError = hasSource && hasDestination && source && source === destination ? 'Choose a different destination bin.' : hasDestination && toBin && amount > toBin.room ? `Only ${units(toBin.room)} fit in ${destination}.` : ''
  const needsReference = type === 'outbound' && !reference.trim()
  const referenceError = needsReference && (hasEditedReference || Boolean(product && fromBin && quantity)) ? 'Add an order or shipment reference' : undefined
  const errorCount = [quantityError, binError, referenceError].filter(Boolean).length
  const canSave = product && hasValidQuantity && !needsReference && !quantityError && !binError && (!hasSource || fromBin) && (!hasDestination || toBin)
  const sourceOptions = bins.filter(bin => (bin.balances.get(sku) ?? 0) > 0).map(bin => ({ value: bin.id, label: bin.id, description: `${units(bin.balances.get(sku) ?? 0)} available` }))
  const destinationOptions = bins.filter(bin => bin.id !== source && bin.room > 0).map(bin => ({ value: bin.id, label: bin.id, description: `${bin.used} / ${BIN_CAPACITY} used` }))

  function submit() {
    if (!canSave || isSaving || receipt) return
    setError('')
    setIsSaving(true)
    const record: StockDelivery = {
      id: crypto.randomUUID(), warehouse, sku, shelf: (hasDestination ? destination : source).split('-')[0],
      allocations: hasDestination ? [{ bin: destination, quantity: amount }] : [],
      movement: { type, source: hasSource ? { bin: source, quantity: amount } : undefined },
      details: { supplier: '', reference: reference.trim(), receivedOn: hasSource && hasDestination ? today : date, batch: '', note: note.trim() }, savedAt: Date.now(),
    }
    timer.current = window.setTimeout(() => {
      try {
        const next = saveMovement(record)
        if (!next) { setError('Stock or bin capacity changed. Check the quantity and try again.'); return }
        onInventoryChange(next)
        setHasUndoExpired(false)
        setReceipt(record)
      } catch {
        setError('The movement could not be saved. Try again.')
      } finally {
        setIsSaving(false)
      }
    }, 480)
  }

  function changeType(next: MovementType) {
    if (next === type) return
    setType(next)
    if (next === 'inbound') setSource('')
    if (next === 'outbound') setDestination('')
    setHasEditedReference(false)
    setError('')
  }

  function undo() {
    if (!receipt) return
    try {
      const next = undoStockDelivery(receipt.id)
      if (!next) { setError('The movement can no longer be undone.'); return }
      onInventoryChange(next)
      setError('')
      setReceipt(undefined)
    } catch { setError('The movement could not be undone. Try again.') }
  }

  function recordAnother() {
    setReceipt(undefined); setSku(''); setQuantity(''); setSource(''); setDestination(''); setReference(''); setHasEditedReference(false); setDate(today); setNote(''); setError('')
    requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }))
  }

  function binPicker(kind: 'From' | 'To') {
    const isSource = kind === 'From'
    const value = isSource ? source : destination
    const options = isSource ? sourceOptions : destinationOptions
    return <div className="interaction-field">{kind} bin<Dropdown label={`${kind} bin`} leadingIcon={location} value={value}
      placeholder="Select bin" options={options} searchPlaceholder="Search bins…" isDisabled={!product}
      emptyMessage={query => query ? 'No bins match your search.' : isSource ? 'This product has no stock to move.' : 'No destinations have space available.'}
      onChange={next => { if (isSource) { setSource(next); if (next === destination) setDestination('') } else setDestination(next) }} /></div>
  }

  const referenceField = <InputField label="Reference" value={reference} leadingIcon={hash} placeholder={referencePlaceholders[type]} error={referenceError}
    aria-required={type === 'outbound' || undefined} onBlur={() => setHasEditedReference(true)} onChange={event => setReference(event.target.value)} />
  const recordedDate = receipt && new Date(receipt.savedAt)
  const recordedDay = recordedDate && (localDateValue(recordedDate) === today ? 'Today' : dateLabel(localDateValue(recordedDate)))
  const recordedTime = recordedDate?.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  const fieldCountText = `${errorCount} ${errorCount === 1 ? 'field needs' : 'fields need'} attention`

  return <AddStockDrawer titleId={id} variant="modal" className="inventory-flow-modal movement-modal" isBusy={isSaving} onClose={onClose}>{close => <>
    <OverlayHeader id={id} title={receipt ? 'Movement recorded' : 'New movement'}
      description={receipt ? `Stock updated in ${warehouse}.` : 'Record stock coming in, going out or moving between bins.'} closeIcon={closeIcon} isBusy={isSaving} onClose={close} />
    {receipt ? <>
      <div className={`${styles.body} interaction-body`}>
        <div className="interaction-success movement-confirmation" role="status"><MovementBox type={type} /><strong>{units(amount)} {type === 'inbound' ? 'received' : type === 'outbound' ? 'dispatched' : 'moved'}</strong><span>{productLabel} · {type === 'inbound' ? `into ${destination}` : type === 'outbound' ? `from ${source}` : `${source} → ${destination}`}</span></div>
        <dl className="interaction-details interaction-panel movement-summary-details"><div><dt>Type</dt><dd>{typeLabels[type]}</dd></div><div><dt>Product</dt><dd>{productLabel}</dd></div>
          <div><dt>{type === 'transfer' ? 'From → To' : 'Bin'}</dt><dd>{type === 'transfer' ? `${source} → ${destination}` : source || destination}</dd></div>
          <div><dt>Reference</dt><dd>{receipt.details.reference || '—'}</dd></div><div><dt>Recorded</dt><dd>{recordedDay}, {recordedTime} · Daniel Moore</dd></div></dl>
        <div className="interaction-panel interaction-tile interaction-split movement-undo"><span className="interaction-inline"><span className="icon movement-undo-clock" aria-hidden="true" />{hasUndoExpired ? 'The 10-minute undo window has ended.' : 'Made a mistake? You can undo this for the next 10 minutes.'}</span><Button leadingIcon={undoIcon} disabled={hasUndoExpired} onClick={undo}>Undo</Button></div>
        {error && <StockCallout title="Undo unavailable">{error}</StockCallout>}
      </div>
      <footer className={styles.footer}><span className={styles.footerHint}>Movement ID MV-{receipt.id.slice(0, 5).toUpperCase()}</span><Button leadingIcon={anotherIcon} size="medium" onClick={recordAnother}>Record another</Button><Button hierarchy="primary" size="medium" onClick={close}>Done</Button></footer>
    </> : <form className="interaction-form" onSubmit={event => { event.preventDefault(); submit() }}>
      <fieldset className={`${styles.body} interaction-body movement-fields`} disabled={isSaving} aria-label="Movement details">
        <div className="interaction-field"><strong>Movement type</strong><Tab label="Movement type">
          {(Object.keys(typeLabels) as MovementType[]).map(option => <TabButton key={option} isSelected={type === option} onClick={() => changeType(option)}>{typeLabels[option]}</TabButton>)}
        </Tab></div>
        <div className="interaction-field">Product<Dropdown variant="catalog" popupSize="wide" label="Product" value={sku} leadingIcon={product?.icon ?? packageIcon} placeholder="Select product" searchPlaceholder={productSearchPlaceholder} options={productOptions}
          emptyMessage={() => 'No matching products.'} onChange={value => { if (value !== sku) { setSku(value); setSource(''); setDestination(''); setError('') } }} /></div>
        <div className="interaction-grid interaction-grid--two">
          <InputField label="Quantity" type="number" min={1} step={1} placeholder="0 units" value={quantity} error={quantityError || undefined} helper={hasSource && fromBin ? `${units(available)} available in ${source}` : undefined} onChange={event => setQuantity(event.target.value)} />
          {type === 'transfer' ? referenceField : binPicker(hasSource ? 'From' : 'To')}
        </div>
        {type === 'transfer' ? <div className="interaction-grid interaction-grid--two">{binPicker('From')}{binPicker('To')}</div>
          : <div className="interaction-grid interaction-grid--two">{referenceField}
            <DatePicker label="Date" value={date} latestDate={today} alignment="end" onChange={setDate} /></div>}
        {canSave && <section className="interaction-preview movement-preview" aria-label="After this movement"><div><strong>After this movement</strong><Badge>{units(amount)}{type === 'transfer' && ' moving'}</Badge></div>
          <div className="movement-preview-bins" data-transfer={type === 'transfer' || undefined}>{[fromBin, toBin].filter(bin => !!bin).map((bin, index) => {
            const isSource = bin.id === source
            const before = isSource ? available : bin.used
            const next = before + (isSource ? -amount : amount)
            const capacity = Math.max(BIN_CAPACITY, before, next)
            return <div className="movement-preview-entry" key={bin.id}>
              {index === 1 && <span className="movement-preview-direction"><img className="icon" src={transferArrow} alt="" /></span>}
              <div className="interaction-preview-bin"><strong>{bin.id}</strong><div className="interaction-split"><span className="interaction-inline movement-preview-value"><span className="interaction-muted">{before}</span><img className="icon" src={previewArrow} alt="" /><strong>{next}</strong></span><Badge tone={isSource ? 'neutral' : 'success'}>{isSource ? '−' : '+'}{amount}</Badge></div>
                <div className="movement-preview-track" aria-hidden="true" data-source={isSource || undefined}><i style={{ width: `${Math.min(before, next) / capacity * 100}%` }} /><i style={{ width: `${amount / capacity * 100}%` }} /></div>
              </div>
            </div>
          })}</div></section>}
        {!isSaving && (!errorCount || note.trim()) && <InputField label="Note (optional)" value={note} leadingIcon={noteIcon} placeholder="Add a note for the team" onChange={event => setNote(event.target.value)} />}
        {(error || errorCount > 0) && <StockCallout tone="error" title={error ? 'Movement not recorded' : `Fix ${errorCount} ${errorCount === 1 ? 'field' : 'fields'} to record this movement`}>
          {error || binError || (type === 'outbound' ? 'Outbound movements need a reference and can’t exceed the bin’s stock.' : 'Check the quantity and available space before recording.')}
        </StockCallout>}
      </fieldset>
      <footer className={styles.footer}><span className={`${styles.footerHint}${errorCount ? ` ${styles.invalid}` : ''}`} role={isSaving ? 'status' : undefined}>{isSaving ? `Saving to ${warehouse}…` : errorCount ? fieldCountText : !product ? 'Pick a product to continue' : canSave ? 'Press Enter to record' : 'Complete the movement details'}</span>
        <Button size="medium" onClick={close} disabled={isSaving}>Cancel</Button><Button type="submit" hierarchy="primary" size="medium" leadingIcon={isSaving ? savingIcon : canSave ? submitIcon : undefined} data-saving={isSaving || undefined} disabled={!canSave || isSaving}>{isSaving ? 'Recording…' : type === 'transfer' ? 'Record transfer' : 'Record movement'}</Button></footer>
    </form>}
  </>}</AddStockDrawer>
}
