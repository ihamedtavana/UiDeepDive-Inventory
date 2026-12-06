export const description = "Shipment Card shows one shipment in the “Shipments On Road” section: shipment id, truck, status badge, route with a progress track, dates and three stats (units, progress, distance). The progress track is a separate component, Shipment Status Indicator, documented here too."

export const overviewNote = "All examples are untouched instances of Shipment Card (2036:20593). Each type also has fixed content (id, truck, numbers)."

export const contextIntro = "Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens; “nested” means the instance sits inside another component instance."

export const auditIntro = "Findings collected while documenting these components. Nothing has been changed in the components or tokens — these are suggestions for the team to review."

export const metrics = [
  ["2", "Components"],
  ["3", "Types"],
  ["9", "Card instances in screens"],
  ["1", "Component property"],
] as const

export const anatomyHeadings = ["#", "Part", "Details"]

export const anatomy = [
  ["1", "Card", "338×240 · background/surface/primary/default · border/primary · radius/L · Padding/MD · Shadow/xs"],
  ["2", "Id · truck", "“SHP-2041” Title/SM-Default · “Mercedes-Benz Atego 818” Caption/SM-Regular · text/tertiary"],
  ["3", "Status badge", "Loading (Brand) · In Transit (Warning) · Delivered (Success)"],
  ["4", "Truck image", "Photo, right aligned"],
  ["5", "Route", "From (“New York Central”) and To (“Center-02”) · Label/SM-Default"],
  ["6", "Shipment Status Indicator", "Track with truck icon; fill = progress"],
  ["7", "Dates · stats", "Start / ETA dates · Units · % · KM with icons (icon/tertiary)"],
] as const

export const propertiesHeadings = ["Component", "Property", "Type", "Values", "Default"]

export const properties = [
  ["Shipment Card", "Type", "Variant", "Loading · In Transit · Delivered", "Loading"],
  ["Shipment Card", "Id · truck · route · dates · stats", "—", "Not exposed (fixed per variant)", "—"],
  ["Shipment Status Indicator", "Status", "Variant", "Loading · In Transit · Delivered", "Loading"],
] as const

export const statesHeadings = ["Status", "Track", "Marker"]

export const states = [
  ["Loading", "data-visualization/tertiary (empty)", "Truck icon at the start · brand"],
  ["In Transit", "data-visualization/brand to the middle", "Truck icon at ~51% · brand"],
  ["Delivered", "Green to the end", "Check icon at the end"],
] as const

export const tokensHeadings = ["Part", "Token", "Note"]

export const tokens = [
  ["Card", "background/surface/primary · border/primary · radius/L · Padding/MD · Gap/2XL / LG / MD / SM · Shadow/xs", "—"],
  ["Text", "Title/SM-Default · Caption/SM-Regular · Caption/SM-Strong · Label/SM-Default · Body/SM-Default", "—"],
  ["Badge", "component/badge/filled/Brand/* (Loading)", "Brand text 2.52:1"],
  ["Track", "data-visualization/tertiary · data-visualization/brand · border/tertiary · radius/full", "—"],
] as const

export const contextHeadings = ["Variant", "Example", "Count"]

export const context = [
  ["Card · Loading", "Shipments On Road — Inventory Dashboard, Mobile Draft, Switch Warehouse 04", "3"],
  ["Card · In Transit", "Same three screens", "3"],
  ["Card · Delivered", "Same three screens", "3"],
  ["Status Indicator (all)", "Inside each Shipment Card", "0 (+9 nested)"],
] as const

export const accessibilityHeadings = ["Check", "Detail", "Status"]

export const accessibility = [
  ["Progress", "Expose the track as a progressbar with aria-valuenow, or hide it and keep the % text.", "Required"],
  ["Truck image", "Decorative — empty alt.", "Required"],
  ["Loading badge", "Brand badge text 2.52:1.", "Fail"],
  ["Secondary text", "Truck model, dates and units labels use text/tertiary (2.52:1).", "Fail"],
] as const

export const auditHeadings = ["Finding", "Where", "Details", "Severity"]

export const audit = [
  ["Content not exposed", "Shipment Card", "Only Type is a property. Id, truck, route, dates and stats are fixed per variant, so a new shipment needs many overrides.", "Warning"],
  ["Progress is fixed", "Shipment Status Indicator", "The track position is set by the variant, not by a value. Every In Transit card shows the same position.", "Warning"],
  ["WIP location", "Shipment Status Indicator", "Lives in “❗️ Components - WIP” although it is used in 9 cards.", "Info"],
  ["Tone meaning", "Status badge", "“In Transit” uses Warning (yellow); nothing is wrong with a shipment in transit.", "Info"],
  ["Layer names", "Card · Indicator", "27 + 12 layers keep default names; 6 hidden layers in the card.", "Info"],
  ["Mixed destination names", "Screens", "Destinations mix codes (Center-02, WH-01) with names (New York Central).", "Info"],
  ["Not tokenized", "Preview spacing", "Gaps between the examples in the preview areas (24–40 px) are fixed values on this page only. The components themselves are not affected.", "Not tokenized"],
] as const

export const guidelines = [
  ["Make the track position match the progress number.", "Show 51% on every In Transit card."],
  ["Use Warning only for shipments that need attention.", "Use the Warning tone for normal “In Transit”."],
  ["Show origin and destination with the same naming as the rest of the app.", "Mix warehouse names and codes (Center-02, WH-01) without a legend."],
] as const
