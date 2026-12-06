export const description = 'Shelf Card shows one shelf on the dashboard “Warehouse Storage” grid: icon, shelf name and brands, a stock-health bar, three stock numbers (Available, Out Stock, Reserved) and a “View Shelf” button that opens the Shelf view.'

export const overviewNote = 'The Figma examples use Shelf Card (2282:36534). The second example changes the shelf name and subtitle. Both examples use the same icon, health value and stock counts.'
export const contextIntro = 'Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens. “Nested” means the instance sits inside another component instance.'
export const auditIntro = 'These findings refer to the Shelf Card component and examples in Figma.'

export const metrics = [
  ['1', 'Component'],
  ['3', 'Properties'],
  ['24', 'Instances in screens'],
  ['8', 'Shelves per dashboard'],
] as const

export const anatomyHeadings = ['#', 'Part', 'Details']
export const anatomy = [
  ['1', 'Card', '336×252 · background/surface/primary · border/primary · radius/MD · Padding/LG · Gap/3XL · Shadow/xs'],
  ['2', 'Icon', 'Shelf icon in a bordered tile (instance swap) · icon/primary/default'],
  ['3', 'Label · subtitle', '“Graphics Cards” Title/SM-Default · “NVIDIA / AMD Series” Caption/SM-Regular · text/tertiary'],
  ['4', 'Stock health', 'Label + % · Progress Bar (Percentage Container) with 0–100 scale'],
  ['5', 'Stats', '1,921 Available · 90 Out Stock · 180 Reserved · Body/SM-Default + Caption/SM-Regular'],
  ['6', 'View Shelf', 'Button · Secondary · Filled, full width'],
] as const

export const propertiesHeadings = ['Property', 'Type', 'Values', 'Default']
export const properties = [
  ['Label', 'Text', 'Shelf name', '“Graphics Cards”'],
  ['Subtitle', 'Text', 'Brands / series', '“NVIDIA / AMD Series”'],
  ['Instance Icon', 'Instance swap', 'Any icon', 'gpu icon'],
  ['Health % · stats', '—', 'Fixed text in Figma', '25% · 1,921 · 90 · 180'],
] as const

export const tokensHeadings = ['Part', 'Token', 'Note']
export const tokens = [
  ['Card', 'background/surface/primary · border/primary · radius/MD · Padding/LG · Gap/3XL / XL / LG / MD / SM / XS · Shadow/xs', '3 raw paddings (16, 4, 8)'],
  ['Bar', 'data-visualization/brand · data-visualization/tertiary · radius/full · radius/2XS', 'From Progress Bar'],
  ['Text', 'Title/SM-Default · Caption/SM-Regular · Body/SM-Default · text/primary · text/tertiary', '—'],
  ['Button', 'component/button/filled/secondary/* · Radius', '—'],
] as const

export const contextHeadings = ['Variant', 'Example', 'Count']
export const context = [
  ['Shelf Card', 'Warehouse Storage grid (8 shelves) — Inventory Dashboard, Mobile Draft, Switch Warehouse 04', '0 (+24 nested)'],
] as const

export const guidelines = [
  ['Show the real numbers of each shelf.', 'Copy the same 25% / 1,921 / 90 / 180 to every card.'],
  ['Use the same shelf name as the Sidebar and Shelf view.', 'Write the name differently in different places.'],
  ['Let the health bar change color when stock is low.', 'Show 18% health in the same orange as 90%.'],
] as const

export const contentHeadings = ['Rule', 'Detail', 'Example']
export const content = [
  ['Stat labels', 'Plain words, sentence case.', 'Available · Out of stock · Reserved'],
  ['Subtitle', 'Brands or series, separated by “ / ”.', 'NVIDIA / AMD Series'],
  ['Button', 'Verb + object.', 'View shelf'],
] as const

export const accessibilityHeadings = ['Check', 'Detail', 'Status']
export const accessibility = [
  ['Heading', 'The shelf name should be a heading so screen readers can jump between cards.', 'Required'],
  ['Button name', 'Include the shelf name in the accessible name, such as “View Graphics Cards shelf”.', 'Required'],
  ['Health bar', 'Expose the value to assistive technology or use the visible percentage as its text equivalent.', 'Required'],
  ['Secondary text', 'Subtitle, scale and stat labels use text/tertiary (2.52:1).', 'Fail'],
] as const

export const auditHeadings = ['Finding', 'Where', 'Details', 'Severity']
export const audit = [
  ['Numbers are fixed', 'Shelf Card', 'Figma instances show 25% · 1,921 · 90 · 180 by default. Expose the health percentage and three stock counts as properties.', 'Warning'],
  ['Wording', 'Stats', 'Use “Out of stock” and “View shelf” to match the sentence case used elsewhere.', 'Info'],
  ['Name mismatch', 'Label', '“Graphics Cards” here, “Graphic Cards” in the Sidebar.', 'Error'],
  ['Raw padding', 'Card', '3 padding values (16, 4, 8) use raw values in Figma.', 'Info'],
  ['Layer names', 'Card', '7 layers keep default names and 3 layers are hidden.', 'Info'],
  ['No description', 'Shelf Card', 'Add a description to the Figma component.', 'Info'],
  ['Not tokenized', 'Preview spacing', 'The Figma preview uses fixed gaps of 24–40 px between examples.', 'Not tokenized'],
] as const
