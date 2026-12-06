import './WarehouseSwitcherDocumentation.css'
import { Badge, type BadgeTone } from './Badge'
import { WarehouseSwitcherPreview } from './WarehouseSwitcherPreview'
import { DesignSystemNavigation } from './DesignSystemNavigation'
import { DesignSystemPageHeader } from './DesignSystemPageHeader'
import { DesignSystemTable } from './DesignSystemTable'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { warehouses } from './SwitchWarehouse'
import { TopNavigation } from './TopNavigation'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import * as data from './warehouseSwitcherDocumentationData'
import contextIcon from '../assets/design-system/audit.svg'
import checkIcon from '../assets/design-system/layout-check.svg'
import packageIcon from '../assets/design-system/layout-package.svg'
import searchIcon from '../assets/design-system/search.svg'
import propertiesIcon from '../assets/design-system/shipment-properties.svg'

const page = 'Warehouse Switcher'
const sections = [['Overview', 'overview'], ['Anatomy', 'anatomy'], ['Items', 'items'], ['Usage', 'usage'], ['Accessibility', 'accessibility']] as const
const statusTones = {
  Fail: 'error', Warning: 'warning', Info: 'info', 'Not tokenized': 'warning',
} satisfies Record<string, BadgeTone>

function exportDocumentation() {
  exportDesignSystemCsv('coretech-warehouse-switcher.csv', [
    ['Metric', 'Value'], ...data.metrics.map(([value, label]) => [label, value]), [],
    ['Warehouse', 'Location', 'Shelves'], ...warehouses.map(({ name, location, shelves }) => [name, location, String(shelves)]), [],
    data.anatomyHeadings, ...data.anatomy, [],
    data.propertiesHeadings, ...data.properties, [],
    ['Option state'], ...data.optionStates.map(state => [state]), [],
    data.tokensHeadings, ...data.tokens, [],
    data.contextHeadings, ...data.context, [],
    ['Do', "Don't"], ...data.guidelines, [],
    data.accessibilityHeadings, ...data.accessibility, [],
    data.auditHeadings, ...data.audit,
  ])
}

export function WarehouseSwitcherDocumentation() {
  return <div className="app-shell docs-shell warehouse-switcher-documentation">
    <DesignSystemNavigation page={page} />
    <main aria-labelledby="warehouse-switcher-title">
      <TopNavigation variant="design-system" section="Components" page={page} />
      <div className="docs-content" id="overview" tabIndex={-1}>
        <DesignSystemPageHeader title={page} headingId="warehouse-switcher-title" section="Components" status="In review"
          description={data.description} sections={sections} onExport={exportDocumentation} />

        <SectionCard className="docs-section" aria-labelledby="warehouse-switcher-overview-title">
          <SectionCardTitle headingId="warehouse-switcher-overview-title" icon={packageIcon} action={<Badge>Legacy</Badge>}>Overview</SectionCardTitle>
          <div className="docs-section-body">
            <WarehouseSwitcherPreview variant="overview" />
            <dl className="docs-metrics">
              {data.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <p>{data.overviewNote}</p>
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="anatomy" tabIndex={-1} aria-labelledby="warehouse-switcher-anatomy-title">
          <SectionCardTitle headingId="warehouse-switcher-anatomy-title" icon={searchIcon} action={<Badge>2 components</Badge>}>Anatomy</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="warehouse-switcher-docs-anatomy" label="Warehouse Switcher anatomy" headings={data.anatomyHeadings} rows={data.anatomy} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="items" tabIndex={-1} aria-labelledby="warehouse-switcher-properties-title">
          <SectionCardTitle headingId="warehouse-switcher-properties-title" icon={propertiesIcon} action={<Badge>3 properties</Badge>}>Properties</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="warehouse-switcher-docs-properties" label="Warehouse Switcher properties" headings={data.propertiesHeadings} rows={data.properties} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="warehouse-switcher-states-title">
          <SectionCardTitle headingId="warehouse-switcher-states-title" icon={propertiesIcon} action={<Badge>6 states</Badge>}>Option states</SectionCardTitle>
          <div className="docs-section-body">
            <WarehouseSwitcherPreview variant="states" />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="warehouse-switcher-tokens-title">
          <SectionCardTitle headingId="warehouse-switcher-tokens-title" icon={packageIcon} action={<Badge>Raw values</Badge>}>Tokens</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="warehouse-switcher-docs-tokens" label="Warehouse Switcher tokens" headings={data.tokensHeadings} rows={data.tokens} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="warehouse-switcher-context-title">
          <SectionCardTitle headingId="warehouse-switcher-context-title" icon={contextIcon} action={<Badge>Not used</Badge>}>In Context</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.contextIntro}</p>
            <DesignSystemTable className="warehouse-switcher-docs-context" label="Warehouse Switcher in context" headings={data.contextHeadings}
              rows={data.context.map(([variant, example, count]) => [variant, example, <span className="docs-muted">{count}</span>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="usage" tabIndex={-1} aria-labelledby="warehouse-switcher-usage-title">
          <SectionCardTitle headingId="warehouse-switcher-usage-title" icon={checkIcon}>Usage Guidelines</SectionCardTitle>
          <div className="docs-section-body docs-guidelines">
            {data.guidelines.flatMap(([doText, dontText]) => [
              <article className="docs-example-card" key={doText}><Badge tone="success">Do</Badge><p>{doText}</p></article>,
              <article className="docs-example-card" key={dontText}><Badge tone="error">Don't</Badge><p>{dontText}</p></article>,
            ])}
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="accessibility" tabIndex={-1} aria-labelledby="warehouse-switcher-accessibility-title">
          <SectionCardTitle headingId="warehouse-switcher-accessibility-title" icon={searchIcon} action={<Badge>Legacy</Badge>}>Accessibility</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="warehouse-switcher-docs-accessibility" label="Warehouse Switcher accessibility" headings={data.accessibilityHeadings}
              rows={data.accessibility.map(([check, detail, status]) => [check, detail, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="warehouse-switcher-audit-title">
          <SectionCardTitle headingId="warehouse-switcher-audit-title" icon={contextIcon} action={<Badge>For review</Badge>}>Audit Notes</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.auditIntro}</p>
            <DesignSystemTable className="docs-table--audit warehouse-switcher-docs-audit" label="Warehouse Switcher audit notes" headings={data.auditHeadings}
              rows={data.audit.map(([finding, where, details, status]) => [finding, where, details, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>
      </div>
    </main>
  </div>
}
