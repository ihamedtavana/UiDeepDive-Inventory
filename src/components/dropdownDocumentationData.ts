export const description = "Select opens a list of choices. Searchable Select adds inline filtering, optional groups, and a footer. Date Picker uses the same field and popup surface."
export const overviewNote = "Choose a shelf section below to try the shared Select. Searchable menus use the same trigger with search and results inside the popup."
export const contextIntro = "Choose a dropdown variant based on the content the user needs to find."
export const auditIntro = "Implementation details to check when composing dropdowns."

export const metrics = [
  ["4", "Searchable option types"],
  ["7 + 5", "Select + option states"],
  ["4", "Calendar views"],
] as const

export const anatomyHeadings = ["Component", "Part", "Details"] as const
export const anatomy = [
  ["Select", "Label · field · helper", "256×40 field · radius/MD · Padding/MD · Gap/MD · Label/SM-Default above the field · Caption/SM-Regular for optional help or errors"],
  ["Select", "Leading icon · value · chevron", "16px icons · Label/MD-Regular · placeholder and icon use the tertiary tone in Default · chevron flips when Open"],
  ["Dropdown", "Trigger", "155×32 · background/surface/primary/default · border/primary/default · Radius (button token) · Padding/SM–MD · Gap/MD · Shadow/xs"],
  ["Dropdown", "Leading icon · label · chevron", "16px icon (default “plus”) · Label/MD-Default · text/primary/default · chevron flips when Open"],
  ["Dropdown Option", "Row", "32px · Padding/SM–MD · Gap/MD · Radius · optional leading icon · Label/MD-Default"],
  ["Dropdown Menu Base", "Menu", "200 wide · background/surface/primary/default · border/primary/default · radius/MD · Padding/XS · Gap/SM · 4 options"],
  ["Searchable Menu", "Search · groups · footer", "Search above a scrollable list · section labels with dividers · optional footer stays visible"],
  ["Rich Option", "Leading visual · title · description", "Optional icon tile, flag or logo · trailing check for the current selection"],
  ["Date Picker", "Header · cells · actions", "Month and year switch views · Today, Cancel, and Apply below the calendar"],
] as const

export const propertiesHeadings = ["Component", "Property", "Type", "Values", "Default"] as const
export const properties = [
  ["Select", "State", "Variant", "Default · Hover · Filled · Focused · Open · Disabled · Error", "Default"],
  ["Select", "Label / Show Label", "Text · Boolean", "Any label · true/false", "Label · true"],
  ["Select", "Value", "Text", "Placeholder or selected value", "Select an option"],
  ["Select", "Helper / Show Helper", "Text · Boolean", "Any help or error message · true/false", "Hidden"],
  ["Select", "Leading Icon / Show Leading Icon", "Swap · Boolean", "Any 16px icon · true/false", "grid-01 · true"],
  ["Select", "Show Search", "Boolean", "Search row in the open menu", "Optional"],
  ["Dropdown", "State", "Variant", "Default · Focused · Open", "Default"],
  ["Dropdown", "Label", "Text", "Any", "“Select option”"],
  ["Dropdown", "Leading Icon / Show Leading Icon", "Swap · Boolean", "Any icon · true/false", "plus · true"],
  ["Dropdown Option", "State", "Variant", "Default · Hover · Pressed · Focused · Disabled", "Default"],
  ["Dropdown Option", "Label", "Text", "Any", "“Option”"],
  ["Dropdown Option", "Leading Icon / Show Leading Icon", "Swap · Boolean", "Any icon · true/false", "plus · true"],
  ["Dropdown Menu Base", "—", "—", "No properties", "—"],
  ["Searchable Menu", "Option type", "Variant", "Simple · Two-line · Icon box · Avatar", "Simple"],
  ["Searchable Menu", "State", "Variant", "Results · Empty", "Results"],
  ["Searchable Menu", "Add new / Group labels", "Optional", "Footer action · section labels", "Hidden"],
  ["Rich Option", "Leading", "Variant", "None · Icon Tile · Avatar · Flag", "None"],
  ["Dropdown Option / Rich Option", "Selected", "Boolean", "Trailing check · tinted surface", "False"],
  ["Date Picker", "View", "Variant", "Day · Day range · Month · Year", "Day"],
] as const

export const statesHeadings = ["State", "Background", "Text"] as const
export const selectStates = [
  ["Default", "surface/primary · border/primary", "text/tertiary"],
  ["Hover", "surface/primary/default · border/accent-subtle/default", "text/tertiary (placeholder) · text/primary (selected value)"],
  ["Filled", "surface/primary · border/primary", "text/primary"],
  ["Focused", "surface/primary · border/primary + Focus Ring", "text/primary"],
  ["Open", "surface/primary · border/accent · chevron up", "text/primary"],
  ["Disabled", "surface/primary/hover · border/primary", "text/quaternary/primary"],
  ["Error", "surface/primary · feedback/error/secondary/border", "text/primary · feedback/error/primary/text for helper"],
] as const
export const states = [
  ...selectStates.map(([state, background, text]) => [`Select · ${state}`, background, text] as const),
  ["Option · Default", "none", "text/primary"],
  ["Option · Hover", "background/surface/primary/hover", "text/primary"],
  ["Option · Pressed", "background/surface/primary/pressed", "text/primary"],
  ["Option · Focused", "Focus Ring", "text/primary"],
  ["Option · Disabled", "none", "text/tertiary"],
] as const

export const tokensHeadings = ["Part", "Token", "Note"] as const
export const tokens = [
  ["Surfaces", "background/surface/primary/default · /hover · /pressed", "—"],
  ["Border · radius", "border/primary/default · border/accent-subtle/default · border/accent/default · radius/MD", "The compact Dropdown uses the Button radius"],
  ["Spacing", "Padding/XS · Padding/SM · Padding/MD · Gap/SM · Gap/MD", "—"],
  ["Text", "Label/MD-Default · text/primary · text/tertiary", "—"],
  ["Icons", "icon/tertiary/default · icon/accent/default", "Search and selection check"],
  ["Shadow", "Shadow/xs on simple options", "Subtle shadow beneath each row"],
] as const

export const contextHeadings = ["Variant", "Example"] as const
export const context = [
  ["Select", "Category · Supplier filter · Shelf section"],
  ["Searchable Select · Simple", "Shelf and Shelf / bin filters"],
  ["Searchable Select · Two-line", "Default bin · From bin · To bin"],
  ["Searchable Select · Icon box", "Warehouse with flags"],
  ["Searchable Select · Avatar", "Supplier with company logo"],
  ["Date Picker", "Received on · New movement date · Export date range"],
] as const

export const accessibilityHeadings = ["Check", "Detail", "Status"] as const
export const accessibility = [
  ["Pattern", "Trigger is a button with aria-haspopup=\"listbox\" and aria-expanded; options are role=\"option\".", "Required"],
  ["Selected option", "The selected row exposes aria-selected and displays a check.", "Pass"],
  ["Keyboard", "Arrow keys move between enabled options. Search keeps focus while navigating results. Escape returns focus to the trigger.", "Required"],
  ["Focus", "Trigger and options have a Focused state.", "Pass"],
  ["Target size", "32px rows.", "Pass"],
] as const

export const auditHeadings = ["Finding", "Where", "Details", "Severity"] as const
export const audit = [
  ["Empty search", "Searchable Select", "Show the Compact Empty State inside the menu. Keep the footer visible when present.", "Info"],
  ["Supplier creation", "Supplier menu", "Add new supplier appears as a disabled footer action.", "Info"],
] as const

export const guidelines = [
  ["Use the labelled Select in forms and the compact Dropdown for inline controls.", "Use a decorative chevron to imply a text field opens a list."],
  ["Show the current value as the label (“Section A”).", "Keep “Select option” after something is chosen."],
  ["Mark the current option in the open menu.", "Open a menu with no sign of the current choice."],
] as const
