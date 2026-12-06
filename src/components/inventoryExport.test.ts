import { expect, it } from 'vitest'
import { Workbook } from 'exceljs'
import { PDFDocument } from 'pdf-lib'
import { createInventoryExport, exportData } from './inventoryExport'

function readBlob<T extends string | ArrayBuffer>(blob: Blob, mode: 'text' | 'buffer') {
  return new Promise<T>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as T)
    reader.onerror = () => reject(reader.error)
    if (mode === 'text') reader.readAsText(blob)
    else reader.readAsArrayBuffer(blob)
  })
}

it('exports only the configured sections as CSV, Excel worksheets and PDF pages', async () => {
  const warehouse = 'New York Central'
  const data = exportData(warehouse, '30 days', []).filter(section => section.name === 'Overview KPIs' || section.name === 'Warehouse overview & shelves')
  const files = await Promise.all((['CSV', 'Excel', 'PDF'] as const).map(format => createInventoryExport(format, warehouse, '30 days', data)))
  const csv = await readBlob<string>(files[0].blob, 'text')
  expect(csv).toContain('"Units on hand",1234')
  expect(csv).toContain('"A1","Graphics Cards",186,288,65')
  expect(csv).not.toContain('Recent stock movements')

  const workbook = new Workbook()
  const excel = await readBlob<ArrayBuffer>(files[1].blob, 'buffer')
  await workbook.xlsx.load(excel)
  expect(workbook.worksheets.map(sheet => sheet.name)).toEqual(data.map(section => section.name))
  expect(workbook.worksheets[0].getCell('B3').value).toBe(1234)

  const document = await PDFDocument.load(await readBlob<ArrayBuffer>(files[2].blob, 'buffer'))
  expect(document.getPageCount()).toBe(2)
})
