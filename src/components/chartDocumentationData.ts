export const description = "Chart components belong to the “Inventory movement” chart: Chart Bar is one bar of the grouped In / Out bar chart, and Chart Tooltip shows the values of a period on hover or selection. Both sit in the “❗️ Components - WIP” frame."

export const overviewNote = "Examples are untouched instances of Chart Bar (5825:32089) and Chart Tooltip (1955:13649). The Chart Bar description says: resize the height to the value."

export const metrics = [
  ["2", "Components"],
  ["4", "Bar variants"],
  ["0", "Chart Bar instances"],
  ["3", "Tooltip instances"],
] as const

export const anatomyHeadings = ["Component", "Part", "Details"]
export const anatomy = [
  ["Chart Bar", "Bar", "16×120 · radius/XS. In = brand, Out = neutral. Default is the light tint (data-visualization/highlight), Active the full color."],
  ["Chart Tooltip", "Container", "106×82 · background/surface/primary · border/primary · radius/MD · Padding/SM–MD · Shadow/xs"],
  ["Chart Tooltip", "Title", "“Oct 2026” · Body/SM-Default · text/tertiary"],
  ["Chart Tooltip", "Rows", "Swatch (radius/2XS, data-visualization/brand · /primary) · value Label/SM-Default · unit “in” / “out” text/tertiary"],
] as const

export const propertiesHeadings = ["Component", "Property", "Type", "Values", "Default"]
export const properties = [
  ["Chart Bar", "Series", "Variant", "In · Out", "In"],
  ["Chart Bar", "State", "Variant", "Default · Active", "Default"],
  ["Chart Tooltip", "Title", "Text", "Period", "“Oct 2026”"],
  ["Chart Tooltip", "In value · Out value", "Text", "Number", "“2,470” · “2,310”"],
] as const

export const tokensHeadings = ["Part", "Token", "Note"]
export const tokens = [
  ["Bar", "data-visualization/highlight · data-visualization/brand · data-visualization/primary · neutral tint · radius/XS", "—"],
  ["Tooltip", "background/surface/primary · border/primary · radius/MD · Padding/SM · Padding/MD · Gap/MD · Shadow/xs", "—"],
  ["Tooltip text", "Body/SM-Default · Label/SM-Default · text/primary · text/tertiary", "—"],
] as const

export const contextIntro = "Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens; “nested” means the instance sits inside another component instance."

export const contextHeadings = ["Variant", "Example", "Count"]
export const context = [
  ["Chart Tooltip", "Inventory movement chart — Inventory Dashboard, Mobile Draft, Switch Warehouse 04", "3"],
  ["Chart Bar (all variants)", "Not used in screens", "0"],
] as const

export const guidelines = [
  ["Show the tooltip for the hovered or selected period only.", "Show tooltips for several periods at once."],
  ["Use Active only for the bars of the selected period.", "Mix light and full bars without a reason."],
  ["Write units in the tooltip (“in”, “out”) and a legend under the chart.", "Rely on brand vs dark color alone."],
] as const

export const accessibilityHeadings = ["Check", "Detail", "Status"]
export const accessibility = [
  ["Data alternative", "Provide the chart data as a table or a summary sentence.", "Required"],
  ["Keyboard", "Periods must be reachable with the keyboard so the tooltip is not hover-only.", "Required"],
  ["Default bar contrast", "Light tints (Default) are low contrast against white (non-text needs 3:1).", "Check"],
  ["Tooltip text", "Title and units use text/tertiary (2.52:1).", "Fail"],
] as const

export const auditIntro = "Findings collected while documenting these components. Nothing has been changed in the components or tokens — these are suggestions for the team to review."

export const auditHeadings = ["Finding", "Where", "Details", "Severity"]
export const audit = [
  ["Chart Bar unused", "Chart Bar", "0 instances — the bars in the Inventory movement chart are not built from it.", "Warning"],
  ["WIP location", "Both", "Both live in “❗️ Components - WIP”. Move them once they are final.", "Info"],
  ["Height by resizing", "Chart Bar", "The value is set by resizing the bar; there is no axis or scale guidance for designers.", "Info"],
  ["Units lowercase", "Chart Tooltip", "“in” / “out” are lowercase while legends use “In” / “Out”.", "Info"],
  ["Contrast", "Tooltip", "text/tertiary 2.52:1.", "Error"],
  ["Not tokenized", "Preview spacing", "Gaps between the examples in the preview areas (24–40 px) are fixed values on this page only. The components themselves are not affected.", "Not tokenized"],
] as const
