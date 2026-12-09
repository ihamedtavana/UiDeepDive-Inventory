import { useId, useState } from 'react'
import plus from '../assets/design-system/iconography/plus.svg'
import grid from '../assets/imgGrid01.svg'
import truck from '../assets/stock-truck-01.svg'
import { Dropdown } from './Dropdown'
import { DropdownFooter } from './DropdownFooter'
import { DropdownMenuBase } from './DropdownMenuBase'
import { DropdownOption } from './DropdownOption'
import { DropdownTrigger } from './DropdownTrigger'
import { selectStates } from './dropdownDocumentationData'
import { supplierOptions } from './supplierOptions'

const sections = ['Section A', 'Section B', 'Section C', 'Section D'].map(label => ({ value: label, label }))
const suppliers = supplierOptions([])
const optionStates = ['Default', 'Hover', 'Pressed', 'Focused', 'Disabled'] as const
const leadingIcon = <img src={plus} width={16} height={16} alt="" />
const noop = () => {}

export function DropdownPreview({ variant }: { variant: 'overview' | 'states' }) {
  const id = useId()
  const [section, setSection] = useState('')
  const [supplier, setSupplier] = useState('')

  if (variant === 'overview') return <div className="dropdown-docs-preview dropdown-docs-preview--overview">
    <figure>
      <Dropdown hasLabel label="Shelf section" value={section} options={sections} leadingIcon={grid} onChange={setSection} />
      <figcaption>Select a shelf section</figcaption>
    </figure>
    <figure className="dropdown-docs-searchable">
      <Dropdown hasLabel label="Supplier" value={supplier} options={suppliers} placeholder="Select supplier" leadingIcon={truck}
        optionType="Avatar" searchPlaceholder="Search suppliers…" emptyIcon="supplierSearch" emptyMessage={query => `No supplier named “${query}”`}
        emptyDescription="Try another name." footer={<DropdownFooter label="Add new supplier" isDisabled />} onChange={setSupplier} />
      <figcaption>Searchable Select</figcaption>
    </figure>
    <figure>
      <div inert aria-hidden="true"><DropdownTrigger state="Open" leadingIcon={leadingIcon}>Select option</DropdownTrigger></div>
      <figcaption>Dropdown · Open</figcaption>
    </figure>
    <figure>
      <div className="dropdown-docs-menu" inert aria-hidden="true">
        <DropdownMenuBase id={`${id}-menu`} labelId={`${id}-menu-caption`}>
          {Array.from({ length: 4 }, (_, index) => <DropdownOption key={index} id={`${id}-menu-${index}`}
            label="Option" leadingIcon={leadingIcon} isSelected={false} onClick={noop} />)}
        </DropdownMenuBase>
      </div>
      <figcaption id={`${id}-menu-caption`}>Dropdown Menu Base</figcaption>
    </figure>
  </div>

  return <div className="dropdown-docs-preview dropdown-docs-preview--states">
    {selectStates.map(([state]) => <figure className="dropdown-docs-select" key={state}>
      <div className="dropdown" data-field="true" data-disabled={state === 'Disabled' || undefined} inert aria-hidden="true">
        <span className="dropdown-field-label">Label</span>
        <DropdownTrigger size="medium" state={state} leadingIcon={grid}><span className="dropdown-value">Select an option</span></DropdownTrigger>
      </div>
      <figcaption>{`Select · ${state}`}</figcaption>
    </figure>)}
    {optionStates.map(state => <figure key={state}>
      <div inert aria-hidden="true"><DropdownOption id={`${id}-${state}`} label="Option" leadingIcon={leadingIcon}
        state={state} isSelected={false} onClick={noop} /></div>
      <figcaption>{state === 'Default' ? 'Option · Default' : state}</figcaption>
    </figure>)}
  </div>
}
