import type { WarehouseOptionState } from './WarehouseOption'

export const description = 'Switch Warehouse / Open and Warehouse Option are the first version of the warehouse switcher: a small popover with a search field and a list of warehouses. The new Warehouse Switch feature (list + map, see Warehouse List Card) has replaced it in the screens.'
export const metrics = [['2', 'Components'], ['6', 'Option states'], ['0', 'Instances in screens'], ['22', 'Text layers without a style']] as const
export const overviewNote = 'Examples are untouched instances of Switch Warehouse / Open (6726:11764) and Warehouse Option (6735:11756). Both sit in “❗ Components - WIP”.'
export const optionStates = ['Default', 'Hover', 'Pressed', 'Selected', 'Disabled', 'Focused'] as const satisfies readonly (WarehouseOptionState | 'Pressed')[]

export const anatomyHeadings = ['Component', 'Part', 'Details'] as const
export const anatomy = [
  ['Switch Warehouse / Open', 'Panel', '352×367 · title “Switch warehouse” · hint · search field · 4 Warehouse Options'],
  ['Warehouse Option', 'Row', '320×50 · name (text/primary) · location (text/tertiary) · “16 Shelves” Neutral Badge · radius/MD'],
] as const

export const propertiesHeadings = ['Component', 'Property', 'Type', 'Values', 'Default'] as const
export const properties = [
  ['Switch Warehouse / Open', '—', '—', 'No properties', '—'],
  ['Warehouse Option', 'State', 'Variant', optionStates.join(' · '), 'Default'],
  ['Warehouse Option', 'Warehouse name · Warehouse details', 'Text', 'Any', 'New York Central · New York, NY'],
] as const

export const tokensHeadings = ['Part', 'Token', 'Note'] as const
export const tokens = [
  ['Option', 'background/surface/primary · radius/MD · Gap/MD / SM · Padding/XS / SM', '6 raw paddings (8px)'],
  ['Text', 'text/primary · text/tertiary', '12 option text layers + 10 panel text layers have no text style'],
  ['Badge', 'component/badge/filled/Neutral/*', '—'],
] as const

export const contextIntro = 'Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens; “nested” means the instance sits inside another component instance.'
export const contextHeadings = ['Variant', 'Example', 'Count'] as const
export const context = [
  ['Switch Warehouse / Open', 'Not used in screens', '0'],
  ['Warehouse Option', 'Only inside Switch Warehouse / Open', '0'],
] as const

export const guidelines = [
  ['Use Warehouse List Card + Switch Action Bar for switching warehouses.', 'Use these legacy components in new screens.'],
  ['Delete or archive the legacy set once the team agrees.', 'Keep two switchers in the library without a note.'],
  ['Keep warehouse names consistent with the new feature.', 'Show warehouses that no longer exist (Los Angeles West, Chicago North, Dallas South).'],
] as const

export const accessibilityHeadings = ['Check', 'Detail', 'Status'] as const
export const accessibility = [
  ['Status', 'Not reviewed in depth — the component is not used in any screen.', 'Info'],
  ['Location', 'text/tertiary 2.52:1.', 'Fail'],
] as const

export const auditIntro = 'Findings collected while documenting these components. Nothing has been changed in the components or tokens — these are suggestions for the team to review.'
export const auditHeadings = ['Finding', 'Where', 'Details', 'Severity'] as const
export const audit = [
  ['Replaced and unused', 'Both', '0 instances in screens. The new Warehouse Switch feature does this job. Archive or delete after review.', 'Warning'],
  ['Unstyled text', 'Both', '22 text layers have no text style.', 'Warning'],
  ['Raw padding', 'Warehouse Option', '6 padding values (8px) are not linked to tokens.', 'Info'],
  ['Different warehouses', 'Switch Warehouse / Open', 'Lists Los Angeles West, Chicago North, Dallas South — not the warehouses used in the new feature (Frankfurt, London, Tokyo, Riyadh).', 'Info'],
  ['Duplicate entry point', 'Sidebar - Warehouse Card', 'The “Switch Warehouse” row in the Sidebar shows a counter of 4 warehouses; the new feature lists 5.', 'Info'],
  ['Not tokenized', 'Preview spacing', 'Gaps between the examples in the preview areas (24–40 px) are fixed values on this page only. The components themselves are not affected.', 'Not tokenized'],
] as const
