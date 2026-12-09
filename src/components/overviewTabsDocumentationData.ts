export const preview = {
  name: 'Overview Tabs/Default',
  warehouse: 'New York Central',
  syncStatus: 'Synced 2 min ago',
  period: '30 days',
  range: 'Oct 2 – Oct 31',
} as const

export const description = 'Overview Tabs/Default is the page header of the dashboard: page title (“New York Central”), a “Synced 2 min ago” badge, the selected date range, the period Tab (Today · 7 days · 30 days · 90 days · Custom) and the Export button.'
export const overviewNote = 'Example is an instance of Overview Tabs/Default (2044:20994), narrowed to fit the preview.'
export const metrics = [[1, 'Component'], [0, 'Properties'], [3, 'Instances in screens'], [1, 'Raw gap (114px)']] as const

export const anatomyHeadings = ['#', 'Part', 'Details']
export const anatomy = [
  ['1', 'Title', '“New York Central” · Display/LG · text/primary'],
  ['2', 'Sync badge', 'Neutral Badge “Synced 2 min ago”'],
  ['3', 'Date range', 'Calendar icon + “Oct 2 – Oct 31” · Body/SM-Default'],
  ['4', 'Period tabs', 'Tab with 5 Tab Buttons (see Tab, C3)'],
  ['5', 'Export', 'Button · Secondary · Filled with upload icon'],
] as const

export const propertiesHeadings = ['Property', 'Type', 'Values', 'Default']
export const properties = [['—', '—', 'No properties: title, sync time, range and active tab are fixed', '—']] as const

export const tokensHeadings = ['Part', 'Token', 'Note']
export const tokens = [
  ['Layout', 'Gap/LG / MD / SM · Padding/XS / SM / MD / LG', 'Gap between title and actions is a raw 114px'],
  ['Title · badge', 'Display/LG · text/primary · component/badge/filled/Neutral/*', '—'],
  ['Tabs', 'background/surface/tertiary · background/surface/primary · Label/SM-Default · Shadow/xs', '—'],
  ['Export', 'component/button/filled/secondary/* · Radius', '—'],
] as const

export const contextIntro = 'Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens; “nested” means the instance sits inside another component instance.'
export const contextHeadings = ['Variant', 'Example', 'Count']
export const context = [[preview.name, 'Inventory Dashboard · Final Design - Collapsed · Switch Warehouse 04', '3']] as const

export const guidelines = [
  ['Use “space between” so the header adapts to the page width.', 'Use a fixed gap to push the actions to the right.'],
  ['Update the date range text when a period tab is selected.', 'Show “Oct 2 – Oct 31” for every tab.'],
  ['Open the Custom Date Range popover from “Custom”.', 'Make “Custom” a dead end.'],
] as const

export const accessibilityHeadings = ['Check', 'Detail', 'Status']
export const accessibility = [
  ['Heading', 'Title is the page’s h1.', 'Required'],
  ['Tabs', 'Period tabs are a segmented control: role="radiogroup" or tablist with aria-selected.', 'Required'],
  ['Sync status', '“Synced 2 min ago” should update politely (aria-live="polite").', 'Info'],
  ['Tab states', 'Tab Button has no Focused state (see Tab).', 'Fix'],
] as const

export const auditIntro = 'Findings collected while documenting this component. Nothing has been changed in the components or tokens — these are suggestions for the team to review.'
export const auditHeadings = ['Finding', 'Where', 'Details', 'Severity']
export const audit = [
  ['Name', preview.name, 'It is a page header, not tabs, and “/Default” suggests variants that do not exist. Suggest “Page Header”.', 'Warning'],
  ['Raw gap', 'Header', '114px fixed gap instead of space-between (also noted on the Layout page).', 'Warning'],
  ['No properties', 'Header', 'Title, sync time, date range and selected tab are fixed.', 'Warning'],
  ['Layer names', 'Header', '5 layers keep default names.', 'Info'],
  ['No description', preview.name, 'The component has no description.', 'Info'],
  ['Not tokenized', 'Preview spacing', 'Gaps between the examples in the preview areas (24–40 px) are fixed values on this page only. The components themselves are not affected.', 'Not tokenized'],
] as const
