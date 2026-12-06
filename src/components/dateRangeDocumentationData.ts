export const description = 'Custom Date Range / Open is the popover that opens from the “Custom” tab of the dashboard period selector. It has a title, a start date and end date field, and Cancel / Apply buttons.'
export const previewName = 'Custom Date Range / Open'
export const exampleRange = { start: '2026-10-02', end: '2026-10-31' }
export const overviewNote = 'The example uses the dates from Custom Date Range / Open (6726:11738) in “❗️ Components - WIP”.'

export const metrics = [
  ['1', 'Component'],
  ['0', 'Properties'],
  ['0', 'Instances in screens'],
  ['2', 'Text layers without a style'],
] as const

export const anatomyHeadings = ['#', 'Part', 'Details']
export const anatomy = [
  ['1', 'Panel', '348×203 · background/surface/primary · border/primary · radius/MD · Padding/LG · Shadow/xs'],
  ['2', 'Title · hint', '“Custom date range” · “Select a start and end date.” (text/tertiary)'],
  ['3', 'Start date', 'Label/SM-Default label · field with calendar icon · Label/MD-Regular value'],
  ['4', 'End date', 'Same as Start date'],
  ['5', 'Actions', 'Cancel (Secondary) · Apply (Primary)'],
] as const

export const propertiesHeadings = ['Property', 'Type', 'Values', 'Default']
export const properties = [['—', '—', 'No properties: title, dates and states are fixed', '—']] as const

export const tokensHeadings = ['Part', 'Token', 'Note']
export const tokens = [
  ['Panel', 'background/surface/primary · border/primary · radius/MD · Padding/LG / MD / SM · Gap/MD · Shadow/xs', '—'],
  ['Fields', 'border/primary · icon/secondary · Label/MD-Regular · Label/SM-Default', '—'],
  ['Title · hint', 'text/primary · text/tertiary', '2 text layers have no text style'],
  ['Buttons', 'component/button/filled/secondary/* · /primary/* · Radius', '—'],
] as const

export const contextIntro = 'Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens. A “nested” instance sits inside another component instance.'
export const contextHeadings = ['Variant', 'Example', 'Count']
export const context = [[previewName, 'Not used in screens', '0']] as const

export const guidelines = [
  ['Pre-fill the fields with the range that is currently shown.', 'Open the popover with empty fields.'],
  ['Disable Apply until the range is valid (end on or after start).', 'Let people apply an end date before the start date.'],
  ['Close on Cancel and Esc and return focus to “Custom”.', 'Leave focus on the page body after closing.'],
] as const

export const accessibilityHeadings = ['Check', 'Detail', 'Status']
export const accessibility = [
  ['Dialog', 'Use role="dialog" labelled by the title and trap focus while open.', 'Required'],
  ['Date input', 'Fields must accept typing as well as calendar selection.', 'Required'],
  ['Apply button', 'White on brand is 2.78:1 (see Button).', 'Fail'],
  ['Hint', 'text/tertiary 2.52:1.', 'Fail'],
] as const

export const auditIntro = 'Findings collected while documenting the Figma component for the team to review.'
export const auditHeadings = ['Finding', 'Where', 'Details', 'Severity']
export const audit = [
  ['Not used', 'Screens', '0 instances: no screen shows the Custom range open.', 'Warning'],
  ['No properties or states', previewName, 'Dates are fixed text. The frame omits the Error state and calendar panel.', 'Warning'],
  ['Unstyled text', 'Title · hint', '2 text layers are not linked to a text style.', 'Warning'],
  ['Fields duplicate Input Field', 'Start / End', 'The date fields are drawn again instead of using Input Field.', 'Info'],
  ['Naming', previewName, 'The “/ Open” suffix reads like a variant. Use a State property instead.', 'Info'],
  ['Layer names', 'Panel', '3 layers keep default names.', 'Info'],
  ['Not tokenized', 'Preview spacing', 'Gaps between the examples in the preview areas (24–40 px) are fixed values on this page only.', 'Not tokenized'],
] as const
