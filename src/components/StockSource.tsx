import { Badge } from './Badge'
import { Button } from './Button'
import { Dropdown } from './Dropdown'
import { DatePicker } from './DatePicker'
import { InputField } from './InputField'
import { SectionCardTitle } from './SectionCardTitle'
import type { StockDetails } from './stockInventory'
import file from '../assets/stock-file-02.svg'
import truck from '../assets/stock-truck-01.svg'
import hash from '../assets/stock-hash-02.svg'
import message from '../assets/stock-message-text-square-01.svg'
import plus from '../assets/design-system/iconography/plus.svg'
import pars from '../assets/supplier-pars.png'
import atlas from '../assets/supplier-atlas.png'
import pcGaming from '../assets/supplier-pcgaming.png'
import nordic from '../assets/supplier-nordic.png'
import delta from '../assets/supplier-delta.png'
import styles from './AddStockPanel.module.css'

const suppliers = [
  { value: '', label: 'Select supplier' },
  { value: 'Pars Components', label: 'Pars Components', image: pars, description: 'Hamburg, DE' },
  { value: 'Atlas Components', label: 'Atlas Components', image: atlas, description: 'Rotterdam, NL' },
  { value: 'PCGaming Digital', label: 'PCGaming Digital', image: pcGaming, description: 'Newark, US' },
  { value: 'Nordic Hardware Supply', label: 'Nordic Hardware Supply', image: nordic, description: 'Gothenburg, SE' },
  { value: 'Delta Tech Distribution', label: 'Delta Tech Distribution', image: delta, description: 'Chicago, US' },
  { value: 'Northwind Hardware', label: 'Northwind Hardware' },
  { value: 'Contoso Distribution', label: 'Contoso Distribution' },
]

export function StockSource({ details, latestReceivedOn, onChange }: { details: StockDetails; latestReceivedOn: string; onChange: (change: Partial<StockDetails>) => void }) {
  return <section className={styles.card}>
    <SectionCardTitle icon={file} variant="compact" action={<Badge>Optional</Badge>}>Source &amp; details</SectionCardTitle>
    <div className={styles.fields}>
      <Dropdown hasLabel label="Supplier" leadingIcon={truck} popupSize="wide" searchPlaceholder="Search suppliers…"
        value={details.supplier} options={suppliers} emptyIcon="suppliers" emptyMessage={query => query ? `No supplier named “${query}”` : 'No suppliers available'} onChange={supplier => onChange({ supplier })}
        footer={<Button appearance="ghost" leadingIcon={plus} disabled>Add new supplier</Button>} />
      <InputField label="Reference / PO" leadingIcon={file} value={details.reference} placeholder="PO-2026-0418" onChange={event => onChange({ reference: event.target.value })} />
      <DatePicker label="Received on" latestDate={latestReceivedOn} value={details.receivedOn} helper="Stock can’t be received in the future."
        onChange={receivedOn => onChange({ receivedOn })} />
      <InputField label="Batch / lot" leadingIcon={hash} value={details.batch} placeholder="Add batch id" onChange={event => onChange({ batch: event.target.value })} />
      <div className={styles.note}><InputField label="Note" leadingIcon={message} value={details.note} placeholder="Add a note for the team" onChange={event => onChange({ note: event.target.value })} /></div>
    </div>
  </section>
}
