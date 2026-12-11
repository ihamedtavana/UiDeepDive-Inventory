import { useId, useRef, useState } from 'react'
import { useDemoScenario } from './demoScenarios'
import { AddStockDrawer } from './AddStockDrawer'
import { Badge } from './Badge'
import { Button } from './Button'
import { Dropdown } from './Dropdown'
import { DropdownFooter } from './DropdownFooter'
import { InputField } from './InputField'
import { OverlayHeader } from './OverlayHeader'
import { StockCallout } from './StockCallout'
import { SuccessCheckIllustration } from './SuccessCheckIllustration'
import { supplierOptions } from './supplierOptions'
import { SHELF_CATALOG, saveWarehouseProduct, warehouseProducts, type InventoryProduct } from './inventoryCatalog'
import { inventoryBins, readStockDeliveries, stockCount, type StockDelivery } from './stockInventory'
import locationIcon from '../assets/filter-shelf.svg'
import hashIcon from '../assets/stock-hash-02.svg'
import truckIcon from '../assets/stock-truck-01.svg'
import styles from './AddStockPanel.module.css'
import './InventoryInteractions.css'

export type ProductEditorMode = 'add' | 'edit' | 'toggle' | 'delete'
const categoryOptions = SHELF_CATALOG.map(shelf => ({ value: shelf.category, label: shelf.category, icon: shelf.icon }))

function suggestSku(category: string, products: InventoryProduct[]) {
  const prefix = SHELF_CATALOG.find(shelf => shelf.category === category)?.prefix ?? 'PRD'
  const sequence = Math.max(100, ...products.map(product => product.sku.startsWith(`${prefix}-`) ? Number(product.sku.slice(prefix.length + 1)) || 0 : 0)) + 1
  return `${prefix}-${String(sequence).padStart(4, '0')}`
}

async function productImage(file: File) {
  if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error('Choose a PNG or JPG up to 5 MB.')
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Preview failed')
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', .85)
  } finally { bitmap.close() }
}

export function ProductEditor({ mode, product, warehouse, shelf, deliveries, onSaved, onAddStock, onClose }: { mode: ProductEditorMode; product?: InventoryProduct; warehouse: string; shelf?: string; deliveries: StockDelivery[]; onSaved: () => void; onAddStock: (product: InventoryProduct) => void; onClose: () => void }) {
  const id = useId()
  const upload = useRef<HTMLInputElement>(null)
  const products = warehouseProducts(warehouse)
  const initialCategory = product?.category ?? SHELF_CATALOG.find(item => item.code === shelf)?.category ?? SHELF_CATALOG[0].category
  const [draft, setDraft] = useState<InventoryProduct>(() => product ?? {
    name: '', sku: suggestSku(initialCategory, products), stockId: crypto.randomUUID(), category: initialCategory, defaultBin: '', image: '', shelf: shelf ?? 'A1', minimum: 4, initial: 0, isActive: true,
  })
  const [activeMode, setActiveMode] = useState(mode)
  const [opening, setOpening] = useState('0')
  const [confirmation, setConfirmation] = useState('')
  const [isSubmitting, setIsSaving] = useState(false)
  const [isReadingImage, setIsUploading] = useState(false)
  const [hasSaved, setIsSaved] = useState(false)
  const [isValidated, setIsValidated] = useState(false)
  const [saveError, setError] = useState('')
  const [uploadError, setImageError] = useState('')
  const isAdding = activeMode === 'add'
  const isDelete = activeMode === 'delete'
  const isToggle = activeMode === 'toggle'
  const isConfirmation = isDelete || isToggle
  const [demo, resetDemo] = useDemoScenario(isDelete ? 'Delete product' : isToggle ? 'Change product status' : isAdding ? 'Add product' : 'Edit product',
    isConfirmation ? 'Saving change|Save failed' : `Invalid product details|Uploading image|Invalid image|Saving change|Save failed${isAdding ? '|Product added' : ''}`, { scope: id })
  const isSaving = isSubmitting || demo === 'Saving change'
  const isUploading = isReadingImage || demo === 'Uploading image'
  const isSaved = hasSaved || demo === 'Product added'
  const error = demo === 'Save failed' ? 'The product could not be saved. Try again.' : saveError
  const imageError = demo === 'Invalid image' ? 'Choose a PNG or JPG up to 5 MB.' : uploadError
  const isActive = (product?.isActive ?? (product?.sku !== 'RAM-0112')) !== false
  const stock = product ? stockCount(deliveries, product.stockId, warehouse) : 0
  const assignedShelf = SHELF_CATALOG.find(item => item.category === draft.category) ?? SHELF_CATALOG[0]
  const binOptions = inventoryBins(deliveries, warehouse).map(bin => ({ value: bin.id, label: bin.id, description: `${bin.used} / 24 used`, group: `Zone ${bin.id[0]}` }))
  const bin = inventoryBins(deliveries, warehouse).find(item => item.id === draft.defaultBin)
  const suppliers = supplierOptions(products.flatMap(item => item.supplier ? [item.supplier] : []))
  const duplicateSku = products.some(item => item.stockId !== draft.stockId && item.sku.toUpperCase() === draft.sku.trim().toUpperCase())
  const skuError = duplicateSku ? 'This SKU is already in use.' : !/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(draft.sku.trim()) ? 'Enter a SKU using letters, numbers or hyphens.' : ''
  const stockError = !Number.isSafeInteger(Number(opening)) || Number(opening) < 0 ? 'Enter a whole number from zero.' : Number(opening) > (bin?.room ?? 0) ? 'Opening stock exceeds remaining bin capacity.' : ''

  function update(values: Partial<InventoryProduct>) { setDraft(current => ({ ...current, ...values })) }

  async function readImage(file: File | undefined) {
    if (!file) return
    setIsUploading(true); setImageError('')
    try { update({ image: await productImage(file) }) }
    catch (cause) { setImageError(cause instanceof Error ? cause.message : 'Could not read the image.') }
    finally { setIsUploading(false) }
  }

  function submit(close: () => void) {
    if (demo) { resetDemo(); return }
    if (isSaving || isUploading || isSaved) return
    if (isDelete && confirmation !== product?.sku) return
    setIsValidated(true)
    setError('')
    if (!isConfirmation && (!draft.name.trim() || skuError || !bin || (isAdding && stockError))) return
    setIsSaving(true)
    try {
      const current = readStockDeliveries()
      const available = inventoryBins(current, warehouse).find(item => item.id === draft.defaultBin)?.room ?? 0
      if (isAdding && Number(opening) > available) { setError('The bin no longer has space for this opening stock.'); return }
      const updated = isConfirmation && product ? { ...product, ...(isDelete ? { isDeleted: true } : { isActive: !isActive }) } : {
        ...draft, name: draft.name.trim(), sku: draft.sku.trim().toUpperCase(), shelf: draft.defaultBin.split('-')[0], image: draft.image || assignedShelf.image,
        ...(isAdding ? { openingStock: Number(opening), openingBin: draft.defaultBin } : {}),
      }
      if (!saveWarehouseProduct(warehouse, updated)) { setError('This SKU is already in use.'); return }
      setDraft(updated)
      onSaved()
      if (isAdding) setIsSaved(true)
      else close()
    } catch {
      setError('The product could not be saved. Try again.')
    } finally { setIsSaving(false) }
  }

  return <AddStockDrawer titleId={id} variant="modal" width={isConfirmation ? 'compact' : 'wide'} isBusy={isSaving} onClose={onClose}>{close => <>
    <OverlayHeader id={id} title={isSaved ? 'Product added' : isDelete ? 'Delete product?' : isToggle ? `${isActive ? 'Deactivate' : 'Reactivate'} product?` : isAdding ? 'Add product' : 'Edit product'}
      badge={!isConfirmation && !isAdding ? <Badge tone={isActive ? 'success' : 'neutral'}>{isActive ? 'Active' : 'Inactive'}</Badge> : undefined}
      onClose={close} />
    {isSaved ? <>
      <div className={`${styles.body} interaction-body`}><div className="interaction-success" role="status"><SuccessCheckIllustration /><strong>{demo === 'Product added' && !draft.name ? 'Sample product' : draft.name} added</strong><span>{draft.sku} · {draft.defaultBin}</span></div></div>
      <footer className={styles.footer}><Button size="medium" onClick={close}>Done</Button><Button size="medium" hierarchy="primary" onClick={() => { if (demo) { resetDemo(); return } onAddStock(draft); close() }}>Add stock</Button></footer>
    </> : <form className="interaction-form" onSubmit={event => { event.preventDefault(); submit(close) }}>
      <div className={`${styles.body} interaction-body`}>
      {isConfirmation ? <>
        <p>{isDelete ? `This removes the product, its bin assignment and movement history from ${warehouse}. You can’t undo this.` : isActive ? 'Keep existing stock and movement history. This product will be excluded from new movement selections.' : 'Make this product available for new movements again.'}</p>
        {isDelete && stock > 0 && <div className="interaction-warning" role="note"><strong>{stock} units are still on hand.</strong><p>Move or adjust them first, or they’ll be written off.</p></div>}
        {isDelete && <InputField label={`Type ${product?.sku} to confirm`} value={confirmation} onChange={event => setConfirmation(event.target.value)} />}
      </> : <>
        <div className="product-editor-lead">
          <div className="product-editor-image">
            <Button className="product-upload" onClick={() => upload.current?.click()} aria-busy={isUploading || undefined} disabled={isUploading} aria-label={draft.image ? 'Replace product image' : 'Upload image'}>
              {draft.image ? <img src={draft.image} alt="Product preview" /> : <><strong>{isUploading ? 'Uploading…' : 'Upload image'}</strong><span className="interaction-muted">PNG or JPG · 5 MB</span></>}
            </Button>
            <input hidden ref={upload} type="file" accept="image/png,image/jpeg" aria-label="Product image" onChange={event => { void readImage(event.target.files?.[0]); event.target.value = '' }} />
            {imageError && <span role="alert">{imageError}</span>}
          </div>
          <div className="interaction-body">
            <InputField label="Product name *" placeholder="e.g. GeForce RTX 5070 Ti" value={draft.name} error={demo === 'Invalid product details' || (isValidated && !draft.name.trim()) ? 'Enter a product name.' : undefined} onChange={event => update({ name: event.target.value })} />
            <div className="interaction-grid interaction-grid--two">
              <Dropdown hasLabel isRequired label="Category" value={draft.category} options={categoryOptions} onChange={category => update({ category, ...(isAdding && draft.sku === suggestSku(draft.category, products) ? { sku: suggestSku(category, products) } : {}) })} />
              <InputField label="SKU *" leadingIcon={hashIcon} value={draft.sku} helper={isAdding ? 'Auto-generated · you can edit' : undefined} error={isValidated ? skuError || undefined : undefined} onChange={event => update({ sku: event.target.value })} />
            </div>
          </div>
        </div>
        <div className="interaction-grid interaction-grid--three">
          <Dropdown hasLabel label="Supplier" leadingIcon={truckIcon} optionType="Avatar" searchPlaceholder="Search suppliers…" placeholder="Select supplier"
            emptyIcon="supplierSearch" emptyMessage={query => query ? `No supplier named “${query}”` : 'No suppliers available'} emptyDescription="Try another name."
            value={draft.supplier ?? ''} options={draft.supplier ? [{ value: '', label: 'Select supplier' }, ...suppliers] : suppliers}
            footer={<DropdownFooter label="Add new supplier" isDisabled />} onChange={supplier => update({ supplier })} />
          <InputField label="Unit cost" type="number" min="0" step=".01" placeholder="749.00" value={draft.unitCost ?? ''} onChange={event => update({ unitCost: event.target.value })} />
          <InputField label="Barcode (EAN)" inputMode="numeric" placeholder="Scan or type" value={draft.barcode ?? ''} onChange={event => update({ barcode: event.target.value })} />
          <Dropdown hasLabel label="Default bin" optionType="Two-line" leadingIcon={locationIcon} value={draft.defaultBin} options={[{ value: '', label: 'Select bin' }, ...binOptions]} searchPlaceholder="Search bins…" emptyIcon="bins"
            emptyMessage={query => query ? `No bins match “${query}”` : 'No bins available'} emptyDescription="Try another bin code."
            error={isValidated && !bin ? 'Select a default bin.' : undefined} onChange={defaultBin => update({ defaultBin })} />
          <InputField label="Minimum stock" type="number" min="0" step="1" value={draft.minimum} onChange={event => update({ minimum: Number(event.target.value) })} />
          {isAdding ? <InputField label="Opening stock" type="number" min="0" step="1" value={opening} error={isValidated ? stockError || undefined : undefined} helper="Add stock later from Needs Restock" onChange={event => setOpening(event.target.value)} />
            : <InputField label="On hand (read-only)" value={`${stock} units`} helper="Change stock with a movement" readOnly disabled />}
        </div>
      </>}
      {error && <StockCallout title="Unable to save">{error}</StockCallout>}
      </div>
      <footer className={styles.footer}><span className={styles.footerHint}>{isDelete ? 'This can’t be undone' : isAdding ? 'Fields marked * are required' : !isToggle && <Button appearance="ghost" onClick={() => setActiveMode('toggle')}>{isActive ? 'Deactivate' : 'Reactivate'}</Button>}</span>
        <Button size="medium" onClick={close}>Cancel</Button><Button size="medium" type="submit" hierarchy="primary" tone={isDelete || (isToggle && isActive) ? 'destructive' : 'default'} aria-busy={isSaving || undefined} disabled={isUploading || isSaving || (isDelete && confirmation !== product?.sku)}>
          {isDelete ? 'Delete product' : isToggle ? (isActive ? 'Deactivate' : 'Reactivate') : isAdding ? 'Add product' : 'Save changes'}</Button>
      </footer>
    </form>}
  </>}</AddStockDrawer>
}
