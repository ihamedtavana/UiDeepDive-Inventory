export const description = 'Input Field is the labelled 40px control for typed values in forms such as Add Stock, product management and Sign in. It supports leading and trailing icons, help text and inline errors.'
export const source = 'The examples use the shared Input Field and follow the states of Input Field (5970:81257) in Figma.'
export const metrics = [['8', 'States shown'], ['9', 'Component properties'], ['63', 'Instances on the Final page'], ['2', 'Flows (Add Stock, Auth)']] as const
export const anatomyHeadings = ['#', 'Part', 'Layer', 'Details'] as const
export const anatomy = [
  ['1', 'Label', 'Label', 'Label/SM-Default · text/secondary/default. Always visible above the field.'],
  ['2', 'Field', 'Field', '256×40 container · background/surface/primary/default · border/primary/default · radius/MD · Padding/MD · Gap/MD'],
  ['3', 'Leading icon', 'Leading Icon', '16px icon · icon/tertiary/default when enabled · icon/quaternary/primary in Disabled.'],
  ['4', 'Value / placeholder', 'Value', 'Label/MD-Regular. text/tertiary/default when empty (placeholder), text/primary/default when filled.'],
  ['5', 'Trailing icon', 'Trailing Icon', 'Optional icon or action · icon/secondary/default when enabled · icon/tertiary/default in Disabled.'],
  ['6', 'Helper text', 'Helper', 'Caption/SM-Regular · text/tertiary/default. Becomes the error message in the Error state.'],
] as const
export const propertiesHeadings = ['Property', 'Type', 'Values', 'Default'] as const
export const properties = [
  ['State', 'Variant', 'Default · Hover · Filled · Focused · Pressed · Typing · Disabled · Error', 'Default'],
  ['Label', 'Text', 'Any', '“Label”'], ['Value', 'Text', 'Placeholder or value', '“Value”'],
  ['Helper', 'Text', 'Any', '“Helper text”'], ['Show Helper', 'Boolean', 'true / false', 'true'],
  ['Show Leading Icon', 'Boolean', 'true / false', 'true'], ['Show Trailing Icon', 'Boolean', 'true / false', 'false'],
  ['Leading Icon', 'Instance swap', 'Any 16px icon', 'marker-pin'], ['Trailing Icon', 'Instance swap', 'Any 16px icon', 'chevron-down'],
] as const
export const statesHeadings = ['State', 'Field', 'Border', 'Value text', 'When'] as const
export const states = [
  ['Default', 'surface/primary', 'border/primary/default', 'text/tertiary (placeholder)', 'Empty field'],
  ['Hover', 'surface/primary', 'border/accent-subtle/default', 'text/tertiary (placeholder)', 'Pointer over the field'],
  ['Filled', 'surface/primary', 'border/primary/default', 'text/primary', 'Has a value'],
  ['Focused', 'surface/primary', 'border/primary + Focus Ring', 'text/primary', 'Keyboard focus'],
  ['Pressed', 'surface/primary', 'border/accent/default + Focus Ring', 'text/primary', 'Pressed preview'],
  ['Typing', 'surface/primary', 'border/accent/default', 'text/tertiary (placeholder) · text/primary (entered value)', 'Editing the field'],
  ['Disabled', 'surface/primary/hover', 'border/primary/default', 'text/quaternary/primary', 'Not editable'],
  ['Error', 'surface/primary', 'feedback/error/secondary/border', 'text/primary', 'Validation failed; helper = message'],
] as const
export const tokensHeadings = ['Part', 'Token', 'Value'] as const
export const tokens = [
  ['Field background', 'background/surface/primary/default · background/surface/primary/hover (Disabled)', '#FFFFFF · #FAFAFA'],
  ['Border', 'border/primary/default · border/accent-subtle/default · border/accent/default · feedback/error/secondary/border', '1px'],
  ['Radius', 'radius/MD', '8 px'], ['Padding · gap', 'Padding/MD · Gap/MD', '12 px · 8 px'],
  ['Label', 'Label/SM-Default · text/secondary/default', '12/16 Medium'],
  ['Value', 'Label/MD-Regular · text/primary or text/tertiary', '14/20 Regular'],
  ['Helper', 'Caption/SM-Regular · text/tertiary/default · text/quaternary/primary · feedback/error/primary/text', '12/16'],
  ['Icons', 'icon/secondary/default · icon/tertiary/default · icon/quaternary/primary', '16 px'],
  ['Typing caret', 'icon/primary/default', '1 × 18 px'],
] as const
export const contextHeadings = ['Variant', 'Example', 'Count'] as const
export const contextNote = 'Where each variant is used in the screens on the 😍 Final page. Counts are instances placed in screens; “nested” means the instance sits inside another component instance.'
export const context = [
  ['Filled', 'Add Stock fields (Warehouse, Shelf, Supplier, PO, Received on) and Sign in / Reset password fields — 13 screens', '36'],
  ['Default', 'Empty fields: Batch / lot, Note, Password — 10 screens', '21 (+1 nested)'],
  ['Error', 'D2 · Validation (Reference / PO) · RC-03 (Confirm new password)', '2'],
  ['Disabled', 'SU-10 · Sign Up · Creating account', '1'],
  ['Pressed · Focused', 'Not used in screens', '0'],
] as const
export const contentHeadings = ['Rule', 'Detail', 'Example'] as const
export const content = [
  ['Labels are nouns', 'Short, sentence case, no colon.', 'Supplier · Reference / PO · Batch / lot'],
  ['Placeholders show format', 'Use “e.g.” for a sample value, “Optional” for optional fields.', 'e.g. PO-2026-0418'],
  ['Errors say how to fix', 'State the rule, not just that it failed.', 'Required for supplier deliveries'],
] as const
export const accessibilityHeadings = ['Check', 'Detail', 'Status'] as const
export const accessibility = [
  ['Label', 'The visible Label must be the field’s <label> (for/id).', 'Required'],
  ['Placeholder contrast', 'Placeholder and helper use text/tertiary (4.74:1 on white).', 'Pass'],
  ['Field border', 'border/primary/default is 1.19:1 on white — the border is the only edge of the field (needs 3:1).', 'Fail'],
  ['Error message', 'Link the helper to the field with aria-describedby and set aria-invalid in Error.', 'Required'],
  ['Focus', 'Focused shows a Focus Ring around the field.', 'Pass'], ['Target size', 'Field is 40px high.', 'Pass'],
] as const
export const auditHeadings = ['Finding', 'Where', 'Details', 'Severity'] as const
export const audit = [
  ['Pressed state on an input', 'State=Pressed', 'Text inputs have no pressed state. Pressed (accent border) and Focused look almost the same. Remove Pressed or merge it with Focused.', 'Warning'],
  ['Leftover helper text', 'Add Stock instances', 'Many instances keep the default “Helper text” in Helper (hidden). Clear it so it never ships by accident.', 'Info'],
  ['Contrast', 'Field border', 'The field border is 1.19:1 on white.', 'Error'],
  ['Hidden layers', 'All variants', '6 hidden layers inside the variants. Check they are needed.', 'Info'],
  ['Same as Search?', 'Search (C4)', 'Search and Input Field share the field look but are separate components with different heights (36 vs 40). Align heights or base Search on Input Field.', 'Info'],
  ['Not tokenized', 'Preview spacing', 'Gaps between the examples in the preview areas (24–40 px) are fixed values on this page only. The components themselves are not affected.', 'Not tokenized'],
] as const
export const guidelines = [
  ['Keep the label visible above the field — it names the field for the whole form.', 'Use the placeholder as the only label.'],
  ['Use Select when choosing from a list (Warehouse, Shelf).', 'Add a decorative chevron to imitate a select.'],
  ['Turn Show Helper off when there is nothing useful to say.', 'Leave the default “Helper text” in hidden or empty helpers.'],
] as const
