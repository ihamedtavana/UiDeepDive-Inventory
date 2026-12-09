type DocumentationRow = readonly [label: string, detail: string]

type DraftComponentDoc = {
  name: string
  slug: string
  figmaNode: string
  description: string
  anatomy: readonly DocumentationRow[]
  states: readonly DocumentationRow[]
  usage: string
  accessibility: string
  related?: readonly DocumentationRow[]
}

export const draftComponentDocs = [
  {
    name: 'Searchable Select',
    slug: 'searchable-select',
    figmaNode: '11516-17752',
    description: 'Select a single item from a list that users can narrow by typing.',
    anatomy: [
      ['Field', 'Shows the placeholder or current selection and opens the searchable menu.'],
      ['Searchable Menu', 'Contains the search input, matching options, and empty-result content.'],
      ['Option', 'Displays an item that can be selected.'],
    ],
    states: [
      ['Closed', 'The field displays its current value or placeholder.'],
      ['Open', 'The menu shows options and accepts a search query.'],
      ['No matches', 'Shows the empty-result message for the current search.'],
    ],
    usage: 'Use for lists such as products and suppliers. Confirm the empty-result action per flow. The inventory includes separate examples for product catalog and supplier.',
    accessibility: 'Give the field an accessible name and support input, arrow keys, Enter, and Escape. Announce results and preserve focus when the menu closes.',
    related: [['Dropdown', '/designsystem/components/dropdown'], ['Search', '/designsystem/components/search']],
  },
  {
    name: 'Date Picker',
    slug: 'date-picker',
    figmaNode: '11517-18000',
    description: 'Choose a date or period using the calendar controls in the inventory flows.',
    anatomy: [
      ['Field', 'Displays the selected date or period and opens the calendar.'],
      ['Header', 'Shows the visible calendar period and its navigation controls.'],
      ['Day', 'Represents an individual date in the calendar grid.'],
      ['Period', 'Represents a selectable calendar period.'],
    ],
    states: [
      ['Closed', 'The field shows the current value or placeholder.'],
      ['Calendar open', 'The user can navigate the calendar and make a selection.'],
      ['Selected', 'The calendar and field reflect the chosen date or period.'],
    ],
    usage: 'Use the calendar where the task calls for a date or period. Review the Date Range component when the flow calls for a start and end date or a dashboard preset.',
    accessibility: 'Label month navigation and date cells. Keep the selected date distinguishable with keyboard focus and a programmatic selection state.',
    related: [['Date Range', '/designsystem/components/date-range'], ['Input Field', '/designsystem/components/input-field']],
  },
  {
    name: 'Route Vehicle Marker',
    slug: 'route-vehicle-marker',
    figmaNode: '9042-14001',
    description: 'Shows the selected shipment’s vehicle position on the Shipments On Road map.',
    anatomy: [
      ['Vehicle marker', 'Locates the associated vehicle on the route.'],
      ['Route', 'Provides the geographic context for the marker.'],
    ],
    states: [
      ['Loading at origin', 'The route view identifies the shipment at its origin.'],
      ['On road', 'The marker identifies the selected shipment along its route.'],
      ['Delivered', 'The route view represents arrival at the destination.'],
    ],
    usage: 'Update the marker when the shipment selection changes. Keep the marker and the shipment status synchronized.',
    accessibility: 'Include the vehicle location or shipment progress in nearby text. Use a decorative marker when it repeats information already available in the route summary.',
    related: [['Shipment Route Map', '/designsystem/components/shipment-route-map']],
  },
  {
    name: 'Shipment List Card',
    slug: 'shipment-list-card',
    figmaNode: '9042-14306',
    description: 'Selects the shipment shown in the Shipments On Road route view.',
    anatomy: [
      ['Shipment identity', 'Identifies the shipment in the list.'],
      ['Shipment status', 'Summarizes the shipment’s progress.'],
      ['Selection surface', 'Activates the corresponding route.'],
    ],
    states: [
      ['Hover', 'Highlights the card under the pointer.'],
      ['Keyboard focus', 'Shows where keyboard interaction is directed.'],
      ['Selected', 'Shows the shipment whose route is active.'],
    ],
    usage: 'Update the route on selection. Preserve the active route when another card receives hover or keyboard focus.',
    accessibility: 'Expose the active shipment programmatically and support Enter and Space for keyboard selection.',
    related: [['Shipment Card', '/designsystem/components/shipment-card'], ['Shipment Route Map', '/designsystem/components/shipment-route-map']],
  },
  {
    name: 'Shipment Route Map',
    slug: 'shipment-route-map',
    figmaNode: '9043-14855',
    description: 'Displays the journey and current status of the shipment selected from the list.',
    anatomy: [
      ['Route', 'Connects the origin and destination.'],
      ['Endpoints', 'Identify the start and end of the shipment journey.'],
      ['Vehicle marker', 'Shows the selected shipment’s position.'],
    ],
    states: [
      ['Loading at origin', 'Shows the shipment at the beginning of its journey.'],
      ['In transit', 'Displays the active shipment route.'],
      ['Delivered', 'Shows the completed journey.'],
    ],
    usage: 'Use alongside the Shipment List Card. The Shipments On Road flow includes a stacked layout for narrow screens.',
    accessibility: 'Provide a textual summary of the origin, destination, and current status. Keep shipment selection available through the list.',
    related: [['Map', '/designsystem/components/map'], ['Shipment List Card', '/designsystem/components/shipment-list-card'], ['Route Vehicle Marker', '/designsystem/components/route-vehicle-marker']],
  },
  {
    name: 'Landing Nav Link',
    slug: 'landing-nav-link',
    figmaNode: '11614-27714',
    description: 'A navigation link used in the Landing v2 header.',
    anatomy: [['Label', 'Names the destination, such as Figma File.'], ['Link', 'Navigates to the destination.']],
    states: [['Default', 'The destination label is available.'], ['Hover', 'The Landing v2 hero shows the Figma File hover example.']],
    usage: 'Use in the landing navigation with a label that identifies the destination.',
    accessibility: 'Use an anchor with an accessible name and visible keyboard focus.',
    related: [['Landing Nav', '/designsystem/components/landing-nav']],
  },
  {
    name: 'Landing Nav',
    slug: 'landing-nav',
    figmaNode: '11614-27722',
    description: 'Groups the destination links at the top of Landing v2.',
    anatomy: [['Brand', 'Identifies the landing page.'], ['Navigation links', 'Provide access to the page destinations.'], ['Menu toggle', 'Reveals links in the narrow layout.']],
    states: [['Desktop', 'Navigation links are displayed in the header.'], ['Mobile closed', 'A menu toggle is available.'], ['Mobile open', 'The navigation links are visible.']],
    usage: 'Keep labels and link destinations consistent across layouts.',
    accessibility: 'Give the menu toggle an accessible name and expose its expanded state. Keep keyboard focus visible as users move through the menu.',
    related: [['Landing Nav Link', '/designsystem/components/landing-nav-link'], ['Top Navigation', '/designsystem/components/top-navigation']],
  },
  {
    name: 'Landing Hero Copy',
    slug: 'landing-hero-copy',
    figmaNode: '11614-27734',
    description: 'Introduces the inventory experience in the Landing v2 hero.',
    anatomy: [['Headline', 'Introduces the experience.'], ['Supporting copy', 'Adds context for the visitor.']],
    states: [['Desktop', 'The copy sits within the larger hero composition.'], ['Tablet and mobile', 'The copy reflows within the narrower hero layouts.']],
    usage: 'Use the headline as the hero’s primary heading and keep related text together when the scene reflows.',
    accessibility: 'Keep the copy selectable and readable as text. Use a heading level that fits the page hierarchy.',
  },
  {
    name: 'Landing Live Event Card',
    slug: 'landing-live-event-card',
    figmaNode: '11614-27763',
    description: 'Surfaces an event from the warehouse scene in Landing v2.',
    anatomy: [['Event label', 'Identifies the event, such as Departed.'], ['Event detail', 'Provides additional context for the event.']],
    states: [['Idle', 'The hero can appear without an active event card.'], ['Event visible', 'The hero includes the card for the active event.']],
    usage: 'Keep the event label understandable at a glance while the warehouse scene is visible.',
    accessibility: 'Keep event information readable without relying on motion or color. Reserve live announcements for events that users need to hear.',
    related: [['Landing Motion Control', '/designsystem/components/landing-motion-control']],
  },
  {
    name: 'Landing Motion Control',
    slug: 'landing-motion-control',
    figmaNode: '11614-27929',
    description: 'Controls animation in the Landing v2 warehouse scene.',
    anatomy: [['Motion toggle', 'Switches between the animated and static scene.'], ['Scene', 'Reflects whether motion is enabled.']],
    states: [['Motion on', 'The warehouse scene animates.'], ['Static', 'The warehouse remains visible without motion.'], ['Reduced motion', 'The hero design includes a static scene for this preference.']],
    usage: 'Keep the scene usable in both modes and use the visitor’s reduced-motion preference when initializing it.',
    accessibility: 'Give the toggle an accessible name, expose its current state, and support keyboard activation.',
    related: [['Landing Live Event Card', '/designsystem/components/landing-live-event-card']],
  },
] as const satisfies readonly DraftComponentDoc[]

export type DraftComponentName = typeof draftComponentDocs[number]['name']
export type { DraftComponentDoc }

export function draftComponentPath(slug: string) {
  return `/designsystem/components/${slug}`
}
