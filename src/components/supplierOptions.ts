import type { DropdownItem } from './Dropdown'
import pars from '../assets/supplier-pars.png'
import atlas from '../assets/supplier-atlas.png'
import pcGaming from '../assets/supplier-pcgaming.png'
import nordic from '../assets/supplier-nordic.png'
import delta from '../assets/supplier-delta.png'

const suppliers = [
  { label: 'Pars Components', image: pars, description: 'Hamburg, DE' },
  { label: 'Atlas Components', image: atlas, description: 'Rotterdam, NL' },
  { label: 'PCGaming Digital', image: pcGaming, description: 'Newark, US' },
  { label: 'Nordic Hardware Supply', image: nordic, description: 'Gothenburg, SE' },
  { label: 'Delta Tech Distribution', image: delta, description: 'Chicago, US' },
]

export function supplierOptions(additionalSuppliers: string[]): DropdownItem[] {
  const names = new Set(suppliers.map(({ label }) => label))
  return [
    ...suppliers.map(supplier => ({ ...supplier, value: supplier.label })),
    ...[...new Set(additionalSuppliers)].filter(name => name && !names.has(name)).map(name => ({
      value: name, label: name, initials: name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase(),
    })),
  ]
}
