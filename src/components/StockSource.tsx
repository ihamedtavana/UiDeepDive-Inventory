import { Badge } from './Badge'
import { Dropdown } from './Dropdown'
import { DropdownFooter } from './DropdownFooter'
import { DatePicker } from './DatePicker'
import { InputField } from './InputField'
import { SectionCardTitle } from './SectionCardTitle'
import type { StockDetails } from './stockInventory'
import { supplierOptions } from './supplierOptions'
import file from '../assets/stock-file-02.svg'
import truck from '../assets/stock-truck-01.svg'
import hash from '../assets/stock-hash-02.svg'
import message from '../assets/stock-message-text-square-01.svg'
import styles from './AddStockPanel.module.css'

const suppliers = supplierOptions(['Northwind Hardware', 'Contoso Distribution'])

export function StockSource({ details, latestReceivedOn, onChange }: { details: StockDetails; latestReceivedOn: string; onChange: (change: Partial<StockDetails>) => void }) {
  return <section className={styles.card}>
    <SectionCardTitle icon={file} variant="compact" action={<Badge>Optional</Badge>}>Source &amp; details</SectionCardTitle>
    <div className={styles.fields}>
      <Dropdown hasLabel label="Supplier" leadingIcon={truck} optionType="Avatar" placeholder="Select supplier" searchPlaceholder="Search suppliers…"
        value={details.supplier} options={details.supplier ? [{ value: '', label: 'Select supplier' }, ...suppliers] : suppliers}
        emptyIcon="supplierSearch" emptyMessage={query => query ? `No supplier named “${query}”` : 'No suppliers available'}
        emptyDescription="Try another name." onChange={supplier => onChange({ supplier })}
        footer={<DropdownFooter label="Add new supplier" isDisabled />} />
      <InputField label="Reference / PO" leadingIcon={file} value={details.reference} placeholder="PO-2026-0418" onChange={event => onChange({ reference: event.target.value })} />
      <DatePicker label="Received on" latestDate={latestReceivedOn} value={details.receivedOn} helper="Stock can’t be received in the future."
        onChange={receivedOn => onChange({ receivedOn })} />
      <InputField label="Batch / lot" leadingIcon={hash} value={details.batch} placeholder="Add batch id" onChange={event => onChange({ batch: event.target.value })} />
      <div className={styles.note}><InputField label="Note" leadingIcon={message} value={details.note} placeholder="Add a note for the team" onChange={event => onChange({ note: event.target.value })} /></div>
    </div>
  </section>
}
