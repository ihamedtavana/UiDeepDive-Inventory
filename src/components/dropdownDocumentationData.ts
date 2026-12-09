export const description = "Select is the labelled field for choosing an option in a form. It opens a Dropdown Menu Base with Dropdown Options and search where needed. The Shelf header uses a compact trigger."
export const overviewNote = "The form control follows Select (10736:16214). The compact trigger and menu follow Dropdown (8446:23462) and Dropdown Menu Base (8448:24289)."
export const contextIntro = "Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens; “nested” means the instance sits inside another component instance."
export const auditIntro = "Findings from the Figma component audit."

export const metrics = [
  ["3", "Components"],
  ["7 + 5", "Select + option states"],
  ["1", "Dropdown in screens (nested)"],
  ["0", "Menu Base instances"],
] as const

export const anatomyHeadings = ["Component", "Part", "Details"] as const
export const anatomy = [
  ["Select", "Label · field · helper", "256×40 field · radius/MD · Padding/MD · Gap/MD · Label/SM-Default above the field · Caption/SM-Regular for optional help or errors"],
  ["Select", "Leading icon · value · chevron", "16px icons · Label/MD-Regular · placeholder and icon use the tertiary tone in Default · chevron flips when Open"],
  ["Dropdown", "Trigger", "155×32 · background/surface/primary/default · border/primary/default · Radius (button token) · Padding/SM–MD · Gap/MD · Shadow/xs"],
  ["Dropdown", "Leading icon · label · chevron", "16px icon (default “plus”) · Label/MD-Default · text/primary/default · chevron flips when Open"],
  ["Dropdown Option", "Row", "32px · Padding/SM–MD · Gap/MD · Radius · optional leading icon · Label/MD-Default"],
  ["Dropdown Menu Base", "Menu", "200 wide · background/surface/primary/default · border/primary/default · radius/MD · Padding/XS · Gap/SM · 4 options"],
] as const

export const propertiesHeadings = ["Component", "Property", "Type", "Values", "Default"] as const
export const properties = [
  ["Select", "State", "Variant", "Default · Hover · Focused · Open · Filled · Disabled · Error", "Default"],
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
] as const

export const statesHeadings = ["State", "Background", "Text"] as const
export const selectStates = [
  ["Default", "surface/primary · border/primary", "text/tertiary"],
  ["Hover", "surface/secondary · border/primary", "text/secondary (placeholder)"],
  ["Focused", "surface/primary · border/primary + Focus Ring", "text/primary"],
  ["Open", "surface/primary · border/accent · chevron up", "text/primary"],
  ["Filled", "surface/primary · border/primary", "text/primary"],
  ["Disabled", "surface/secondary · border/primary", "text/tertiary"],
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
  ["Border · radius", "border/primary/default · Radius · radius/MD", "Radius is the Button component token"],
  ["Spacing", "Padding/XS · Padding/SM · Padding/MD · Gap/SM · Gap/MD", "—"],
  ["Text", "Label/MD-Default · text/primary · text/tertiary", "—"],
  ["Icons", "Stroke bound to text/primary/default", "Should be an icon token"],
  ["Shadow", "Shadow/xs on trigger and options", "Options have no fill"],
] as const

export const contextHeadings = ["Variant", "Example", "Count"] as const
export const context = [
  ["Dropdown · Default", "Inside Shelf Header (“Section A”)", "0 (+1 nested)"],
  ["Dropdown · Focused · Open", "Not used in screens", "0"],
  ["Dropdown Option (all states)", "Not used in screens", "0"],
  ["Dropdown Menu Base", "Not used in screens", "0"],
] as const

export const accessibilityHeadings = ["Check", "Detail", "Status"] as const
export const accessibility = [
  ["Pattern", "Trigger is a button with aria-haspopup=\"listbox\" and aria-expanded; options are role=\"option\".", "Required"],
  ["Selected option", "No Selected state — aria-selected has nothing to map to.", "Fix"],
  ["Keyboard", "Arrow keys move between options; Esc closes and returns focus to the trigger.", "Required"],
  ["Focus", "Trigger and options have a Focused state.", "Pass"],
  ["Target size", "32px rows.", "Pass"],
] as const

export const auditHeadings = ["Finding", "Where", "Details", "Severity"] as const
export const audit = [
  ["Menu Base not used", "Dropdown Menu Base", "0 instances — the open menu in the screens is not built from it.", "Warning"],
  ["No selected option", "Dropdown Option", "There is no Selected / Checked state.", "Warning"],
  ["Shadow on transparent rows", "Dropdown Option", "Options carry Shadow/xs but have no background (same issue as Ghost buttons).", "Info"],
  ["Token misuse", "All three", "Icon strokes use text/primary/default; the trigger borrows the Button “Radius” token.", "Warning"],
  ["Odd default icon", "Dropdown · Option", "Leading icon defaults to “plus” and is on by default.", "Info"],
  ["No descriptions", "All three", "None of the three has a component description.", "Info"],
  ["Not tokenized", "Preview spacing", "Gaps between the examples in the preview areas (24–40 px) are fixed values on this page only. The components themselves are not affected.", "Not tokenized"],
] as const

export const guidelines = [
  ["Use the labelled Select in forms and the compact Dropdown for inline controls.", "Use a decorative chevron to imply a text field opens a list."],
  ["Show the current value as the label (“Section A”).", "Keep “Select option” after something is chosen."],
  ["Mark the current option in the open menu.", "Open a menu with no sign of the current choice."],
] as const
