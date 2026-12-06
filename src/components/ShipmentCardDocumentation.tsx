import './ShipmentCardDocumentation.css'
import { Badge, type BadgeTone } from './Badge'
import { DesignSystemNavigation } from './DesignSystemNavigation'
import { DesignSystemPageHeader } from './DesignSystemPageHeader'
import { DesignSystemTable } from './DesignSystemTable'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { ShipmentCard, type DashboardShipment } from './ShipmentCard'
import { ShipmentStatusIndicator } from './ShipmentStatusIndicator'
import { TopNavigation } from './TopNavigation'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import { wrapTokenPath } from './wrapTokenPath'
import * as data from './shipmentCardDocumentationData'
import checkIcon from '../assets/design-system/layout-check.svg'
import contextIcon from '../assets/design-system/audit.svg'
import packageIcon from '../assets/design-system/layout-package.svg'
import propertiesIcon from '../assets/design-system/shipment-properties.svg'
import searchIcon from '../assets/design-system/search.svg'
import van from '../assets/remaining1_imgWhiteMercedesStyleSprinterVanSideProfile2.png'
import truck from '../assets/remaining1_imgWhiteAtegoBoxTruckProfile1.png'
import lorry from '../assets/remaining1_imgMercedesBenzActrosSideProfile1.png'

const page = 'Shipment Card'
const sections = [['Overview', 'overview'], ['Anatomy', 'anatomy'], ['Items', 'items'], ['Usage', 'usage'], ['Accessibility', 'accessibility']] as const
const examples: readonly DashboardShipment[] = [
  { id: 'SHP-2041', vehicle: 'Mercedes-Benz Atego 818', status: 'Loading', image: van, destination: 'Center-02', end: '04 Nov', units: '410', percent: 0, km: '550' },
  { id: 'SHP-2042', vehicle: 'Mercedes-Benz Atego 818', status: 'In Transit', image: truck, destination: 'WH-01', end: '06 Nov', units: '700', percent: 51, km: '980' },
  { id: 'SHP-2043', vehicle: 'Mercedes-Benz Actros 1845', status: 'Delivered', image: lorry, destination: 'WH-01', end: '06 Nov', units: '1200', percent: 100, km: '940' },
]
const statusTones = {
  Required: 'warning', Fail: 'error', Warning: 'warning', Info: 'info', 'Not tokenized': 'warning',
} satisfies Record<string, BadgeTone>

function exportDocumentation() {
  exportDesignSystemCsv('coretech-shipment-card.csv', [
    ['Metric', 'Value'], ...data.metrics.map(([value, label]) => [label, value]), [],
    ['Shipment', 'Vehicle', 'Status', 'Origin', 'Destination', 'Start', 'End', 'Units', 'Progress', 'Distance (km)'],
    ...examples.map(({ id, vehicle, status, destination, end, units, percent, km }) => [
      id, vehicle, status, 'New York Central', destination, '01 Nov', end, units, `${percent}%`, km,
    ]), [],
    data.anatomyHeadings, ...data.anatomy, [],
    data.propertiesHeadings, ...data.properties, [],
    data.statesHeadings, ...data.states, [],
    data.tokensHeadings, ...data.tokens, [],
    data.contextHeadings, ...data.context, [],
    ['Do', "Don't"], ...data.guidelines, [],
    data.accessibilityHeadings, ...data.accessibility, [],
    data.auditHeadings, ...data.audit,
  ])
}

export function ShipmentCardDocumentation() {
  return <div className="app-shell docs-shell shipment-card-documentation">
    <DesignSystemNavigation page={page} />
    <main aria-labelledby="shipment-card-title">
      <TopNavigation variant="design-system" section="Components" page={page} />
      <div className="docs-content" id="overview" tabIndex={-1}>
        <DesignSystemPageHeader title={page} headingId="shipment-card-title" section="Components" status="In review"
          description={data.description} sections={sections} onExport={exportDocumentation} />

        <SectionCard className="docs-section" aria-labelledby="shipment-overview-title">
          <SectionCardTitle headingId="shipment-overview-title" icon={packageIcon} action={<Badge>Shipments On Road</Badge>}>Overview</SectionCardTitle>
          <div className="docs-section-body">
            <div className="shipment-docs-previews">
              {examples.map(shipment => <figure key={shipment.id}><ShipmentCard shipment={shipment} /><figcaption>{shipment.status}</figcaption></figure>)}
            </div>
            <dl className="docs-metrics">
              {data.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <p>{data.overviewNote}</p>
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="anatomy" tabIndex={-1} aria-labelledby="shipment-anatomy-title">
          <SectionCardTitle headingId="shipment-anatomy-title" icon={searchIcon} action={<Badge>7 parts</Badge>}>Anatomy</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shipment-docs-anatomy" label="Shipment Card anatomy"
              headings={data.anatomyHeadings} rows={data.anatomy.map(([number, part, details]) => [number, part, wrapTokenPath(details)])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="items" tabIndex={-1} aria-labelledby="shipment-properties-title">
          <SectionCardTitle headingId="shipment-properties-title" icon={propertiesIcon} action={<Badge>2 properties</Badge>}>Properties</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shipment-docs-properties" label="Shipment component properties"
              headings={data.propertiesHeadings} rows={data.properties} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shipment-status-title">
          <SectionCardTitle headingId="shipment-status-title" icon={propertiesIcon} action={<Badge>3 states</Badge>}>Status Indicator</SectionCardTitle>
          <div className="docs-section-body">
            <div className="shipment-docs-previews shipment-docs-previews--indicator">
              {examples.map(({ status, percent }) => <figure key={status}>
                <ShipmentStatusIndicator status={status} progress={percent} label={`${status} shipment progress`} />
                <figcaption>{status} · {status === 'In Transit' ? '~' : ''}{percent}%</figcaption>
              </figure>)}
            </div>
            <DesignSystemTable className="shipment-docs-states" label="Shipment Status Indicator states"
              headings={data.statesHeadings} rows={data.states.map(([status, track, marker]) => [status, wrapTokenPath(track), marker])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shipment-tokens-title">
          <SectionCardTitle headingId="shipment-tokens-title" icon={packageIcon} action={<Badge>All tokenized</Badge>}>Tokens</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shipment-docs-tokens" label="Shipment component tokens"
              headings={data.tokensHeadings} rows={data.tokens.map(([part, token, note]) => [part, wrapTokenPath(token), note])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shipment-context-title">
          <SectionCardTitle headingId="shipment-context-title" icon={contextIcon} action={<Badge>9 cards</Badge>}>In Context</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.contextIntro}</p>
            <DesignSystemTable className="shipment-docs-context" label="Shipment components in context"
              headings={data.contextHeadings} rows={data.context.map(([variant, example, count]) => [variant, example, <span className="docs-muted">{count}</span>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="usage" tabIndex={-1} aria-labelledby="shipment-usage-title">
          <SectionCardTitle headingId="shipment-usage-title" icon={checkIcon}>Usage Guidelines</SectionCardTitle>
          <div className="docs-section-body docs-guidelines">
            {data.guidelines.flatMap(([doText, dontText]) => [
              <article className="docs-example-card" key={doText}><Badge tone="success">Do</Badge><p>{doText}</p></article>,
              <article className="docs-example-card" key={dontText}><Badge tone="error">Don't</Badge><p>{dontText}</p></article>,
            ])}
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="accessibility" tabIndex={-1} aria-labelledby="shipment-accessibility-title">
          <SectionCardTitle headingId="shipment-accessibility-title" icon={searchIcon} action={<Badge>WCAG 2.2</Badge>}>Accessibility</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shipment-docs-accessibility" label="Shipment Card accessibility"
              headings={data.accessibilityHeadings} rows={data.accessibility.map(([check, detail, status]) => [check, detail, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shipment-audit-title">
          <SectionCardTitle headingId="shipment-audit-title" icon={contextIcon} action={<Badge>For review</Badge>}>Audit Notes</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.auditIntro}</p>
            <DesignSystemTable className="docs-table--audit shipment-docs-audit" label="Shipment component audit notes"
              headings={data.auditHeadings} rows={data.audit.map(([finding, where, detail, severity]) => [finding, where, wrapTokenPath(detail), <Badge tone={statusTones[severity]}>{severity}</Badge>])} />
          </div>
        </SectionCard>
      </div>
    </main>
  </div>
}
