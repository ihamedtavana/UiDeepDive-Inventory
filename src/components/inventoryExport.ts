import { periodRange, type Period } from './dashboardPeriod'
import { movementRows } from './inventoryHistory'
import { SHELF_CATALOG, warehouseProducts } from './inventoryCatalog'
import { inventorySummary, productSummary, stockCount, type StockDelivery } from './stockInventory'
import { shipmentCatalog } from './shipmentCatalog'

export const exportSections = ['Overview KPIs', 'Warehouse overview & shelves', 'Needs restock', 'Inventory movement', 'Recent stock movements', 'Shipments on road', 'Products'] as const
export const exportFormats = ['CSV', 'Excel', 'PDF'] as const
export type ExportFormat = typeof exportFormats[number]
export type ExportSection = typeof exportSections[number]
type Cell = string | number
type ReportSection = { name: ExportSection; headers: string[]; rows: Cell[][] }
export type ExportFile = { name: string; blob: Blob; format: ExportFormat; sections: number }

export function exportData(warehouse: string, period: Period, deliveries: StockDelivery[]): ReportSection[] {
  const summary = inventorySummary(deliveries, warehouse)
  const health = productSummary(deliveries, warehouse)
  const products = warehouseProducts(warehouse).map(product => ({ ...product, quantity: stockCount(deliveries, product.stockId, warehouse) }))
  const movements = movementRows(deliveries, warehouse, period)
  return [
    { name: 'Overview KPIs', headers: ['Metric', 'Value'], rows: [['Products', products.length], ['Units on hand', summary.used], ['In stock', health.inStock], ['Out of stock', health.out], ['Low stock', health.low], ['Capacity used (%)', summary.percentage]] },
    { name: 'Warehouse overview & shelves', headers: ['Shelf', 'Category', 'Units', 'Capacity', 'Capacity used (%)'], rows: SHELF_CATALOG.map(shelf => { const data = inventorySummary(deliveries, warehouse, shelf.code); return [shelf.code, shelf.category, data.used, data.capacity, data.percentage] }) },
    { name: 'Needs restock', headers: ['Product', 'SKU', 'Bin', 'On hand', 'Minimum'], rows: products.filter(product => product.quantity < product.minimum).map(product => [product.name, product.sku, product.defaultBin, product.quantity, product.minimum]) },
    { name: 'Inventory movement', headers: ['Direction', 'Units'], rows: ['Inbound', 'Outbound', 'Transfer'].map(type => [type, movements.filter(row => row.type === type).reduce((sum, row) => sum + Math.abs(Number(row.quantity)), 0)]) },
    { name: 'Recent stock movements', headers: ['Date', 'SKU', 'Product', 'Type', 'Quantity', 'Reference'], rows: movements.map(row => [row.date, row.sku, row.name, row.type, Number(row.quantity), row.partner]) },
    { name: 'Shipments on road', headers: ['Shipment', 'Status', 'Vehicle', 'Destination', 'Units', 'Progress (%)'], rows: shipmentCatalog.map(shipment => [shipment.id, shipment.status, shipment.vehicle, shipment.destination, shipment.units, shipment.progress]) },
    { name: 'Products', headers: ['SKU', 'Product', 'Category', 'Default bin', 'On hand', 'Minimum', 'Supplier'], rows: products.map(product => [product.sku, product.name, product.category, product.defaultBin, product.quantity, product.minimum, product.supplier ?? '']) },
  ]
}

function csvCell(value: Cell) {
  if (typeof value === 'number') return String(value)
  const safe = /^\s*[=+\-@\t\r\n]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

async function excelBlob(sections: ReportSection[]) {
  const { Workbook } = await import('exceljs')
  const workbook = new Workbook()
  for (const section of sections) {
    const sheet = workbook.addWorksheet(section.name)
    sheet.columns = section.headers.map(header => ({ header, width: header === 'Product' || header === 'Reference' ? 34 : 22 }))
    sheet.addRows(section.rows)
    sheet.views = [{ state: 'frozen', ySplit: 1 }]
    sheet.getRow(1).font = { bold: true }
  }
  return new Blob([await workbook.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

async function pdfBlob(sections: ReportSection[], subtitle: string) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const normal = await doc.embedFont(StandardFonts.Helvetica)
  for (const section of sections) {
    const pageWidth = 792
    const pageHeight = 612
    const margin = 36
    const width = (pageWidth - 2 * margin) / section.headers.length
    let page = doc.addPage([pageWidth, pageHeight])
    let y = pageHeight - margin
    const drawText = async (text: string, x: number, lineY: number, maxWidth: number, isBold = false, size = 9) => {
      const font = isBold ? bold : normal
      const line = text.replace(/\s+/g, ' ').trim()
      try {
        const steps = [...line]
        font.encodeText(line)
        while (font.widthOfTextAtSize(steps.join(''), size) > maxWidth && steps.length) steps.pop()
        page.drawText(steps.join(''), { x, y: lineY, size, font })
      } catch {
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(maxWidth * 3)
        canvas.height = size * 4
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.font = `${isBold ? 'bold ' : ''}${size * 3}px Arial, sans-serif`
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(line, 0, size * 3)
        const raster = await doc.embedPng(canvas.toDataURL('image/png'))
        page.drawImage(raster, { x, y: lineY - size / 3, width: maxWidth, height: size * 4 / 3 })
      }
    }
    const header = async () => {
      await drawText(section.name, margin, y, pageWidth - 2 * margin, true, 16)
      y -= 18
      await drawText(subtitle, margin, y, pageWidth - 2 * margin)
      y -= 28
      for (const [i, label] of section.headers.entries()) await drawText(label, margin + i * width, y, width - 8, true)
      page.drawLine({ start: { x: margin, y: y - 6 }, end: { x: pageWidth - margin, y: y - 6 }, thickness: .5, color: rgb(.7, .7, .7) })
      y -= 20
    }
    await header()
    for (const row of section.rows) {
      if (y < margin) { page = doc.addPage([pageWidth, pageHeight]); y = pageHeight - margin; await header() }
      for (const [i, cell] of row.entries()) await drawText(String(cell), margin + i * width, y, width - 8)
      y -= 15
    }
  }
  return new Blob([(await doc.save()).slice().buffer], { type: 'application/pdf' })
}

export async function createInventoryExport(format: ExportFormat, warehouse: string, period: Period, sections: ReportSection[]) {
  const { start, end } = periodRange(period)
  const name = inventoryExportName(format, warehouse, period)
  const subtitle = `${warehouse} · ${start} – ${end}`
  let blob: Blob
  if (format === 'Excel') blob = await excelBlob(sections)
  else if (format === 'PDF') blob = await pdfBlob(sections, subtitle)
  else {
    const text = sections.map(section => [[section.name], section.headers, ...section.rows].map(row => row.map(csvCell).join(',')).join('\r\n')).join('\r\n\r\n')
    blob = new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' })
  }
  return { name, blob, format, sections: sections.length }
}

export function inventoryExportName(format: ExportFormat, warehouse: string, period: Period) {
  const suffix = { CSV: 'csv', Excel: 'xlsx', PDF: 'pdf' }[format]
  const { start, end } = periodRange(period)
  return `inventory_${warehouse.toLowerCase().replace(/[^a-z0-9]+/g, '-')}_${start}_${end}.${suffix}`
}

export function downloadInventory(file: ExportFile) {
  const url = URL.createObjectURL(file.blob)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
