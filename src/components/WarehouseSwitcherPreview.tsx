import { useLayoutEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { SwitchWarehouse, warehouses } from './SwitchWarehouse'
import { WarehouseOption } from './WarehouseOption'
import { optionStates } from './warehouseSwitcherDocumentationData'

const exampleWarehouse = warehouses[0]
const noop = () => {}

export function WarehouseSwitcherPreview({ variant }: { variant: 'overview' | 'states' }) {
  const [selected, setSelected] = useState(exampleWarehouse.name)
  const [isOpen, setIsOpen] = useState(true)
  const example = useRef<HTMLElement>(null)
  const shouldMoveFocus = useRef(false)

  useLayoutEffect(() => {
    if (!shouldMoveFocus.current) return
    shouldMoveFocus.current = false
    example.current?.querySelector<HTMLElement>(isOpen ? 'input' : 'button')?.focus()
  }, [isOpen])

  function setPreviewOpen(nextIsOpen: boolean) {
    shouldMoveFocus.current = true
    setIsOpen(nextIsOpen)
  }

  if (variant === 'states') return <div className="warehouse-switcher-preview warehouse-switcher-preview--states">
    {optionStates.map(state => <figure key={state}>
      <div inert><WarehouseOption warehouse={exampleWarehouse} state={state} isSelected={state === 'Selected'} onSelect={noop} /></div>
      <figcaption>{state}</figcaption>
    </figure>)}
  </div>

  return <div className="warehouse-switcher-preview warehouse-switcher-preview--overview">
    <figure className="warehouse-switcher-panel-example" ref={example}>
      {isOpen
        ? <SwitchWarehouse selected={selected} onSelect={setSelected} onClose={() => setPreviewOpen(false)} />
        : <Button onClick={() => setPreviewOpen(true)}>Open warehouse switcher</Button>}
      <figcaption>Switch Warehouse / Open</figcaption>
    </figure>
    <figure>
      <div inert><WarehouseOption warehouse={exampleWarehouse} state="Default" isSelected={false} onSelect={noop} /></div>
      <figcaption>Warehouse Option</figcaption>
    </figure>
    <figure>
      <div inert><WarehouseOption warehouse={exampleWarehouse} state="Selected" isSelected onSelect={noop} /></div>
      <figcaption>Warehouse Option · Selected</figcaption>
    </figure>
  </div>
}
