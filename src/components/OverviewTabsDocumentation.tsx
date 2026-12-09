import './OverviewTabsDocumentation.css'
import { Badge, type BadgeTone } from './Badge'
import { DesignSystemNavigation } from './DesignSystemNavigation'
import { DesignSystemPageHeader } from './DesignSystemPageHeader'
import { DesignSystemTable } from './DesignSystemTable'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { OverviewTabsPreview } from './OverviewTabsPreview'
import { TopNavigation } from './TopNavigation'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import * as data from './overviewTabsDocumentationData'
import { wrapTokenPath } from './wrapTokenPath'
import contextIcon from '../assets/design-system/audit.svg'
import checkIcon from '../assets/design-system/layout-check.svg'
import packageIcon from '../assets/design-system/layout-package.svg'
import searchIcon from '../assets/design-system/search.svg'
import propertiesIcon from '../assets/design-system/shipment-properties.svg'

const page = 'Overview Tabs'
const sections = [['Overview', 'overview'], ['Anatomy', 'anatomy'], ['Items', 'items'], ['Usage', 'usage'], ['Accessibility', 'accessibility']] as const
const statusTones = {
  Required: 'warning', Fix: 'error', Warning: 'warning', Info: 'info', 'Not tokenized': 'warning',
} satisfies Record<string, BadgeTone>

function exportDocumentation() {
  exportDesignSystemCsv('coretech-overview-tabs.csv', [
    ['Metric', 'Value'], ...data.metrics.map(([value, label]) => [label, value]), [],
    ['Example', 'Warehouse', 'Sync status', 'Period', 'Date range'],
    [data.preview.name, data.preview.warehouse, data.preview.syncStatus, data.preview.period, data.preview.range], [],
    data.anatomyHeadings, ...data.anatomy, [],
    data.propertiesHeadings, ...data.properties, [],
    data.tokensHeadings, ...data.tokens, [],
    data.contextHeadings, ...data.context, [],
    ['Do', "Don't"], ...data.guidelines, [],
    data.accessibilityHeadings, ...data.accessibility, [],
    data.auditHeadings, ...data.audit,
  ])
}

export function OverviewTabsDocumentation() {
  return <div className="app-shell docs-shell overview-tabs-documentation">
    <DesignSystemNavigation page={page} />
    <main aria-labelledby="overview-tabs-title">
      <TopNavigation variant="design-system" section="Components" page={page} />
      <div className="docs-content" id="overview" tabIndex={-1}>
        <DesignSystemPageHeader title={page} headingId="overview-tabs-title" section="Components" status="In review"
          description={data.description} sections={sections} onExport={exportDocumentation} />

        <SectionCard className="docs-section" aria-labelledby="overview-tabs-overview-title">
          <SectionCardTitle headingId="overview-tabs-overview-title" icon={packageIcon} action={<Badge>Dashboard header</Badge>}>Overview</SectionCardTitle>
          <div className="docs-section-body">
            <OverviewTabsPreview />
            <dl className="docs-metrics">
              {data.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <p>{data.overviewNote}</p>
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="anatomy" tabIndex={-1} aria-labelledby="overview-tabs-anatomy-title">
          <SectionCardTitle headingId="overview-tabs-anatomy-title" icon={searchIcon} action={<Badge>5 parts</Badge>}>Anatomy</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="overview-tabs-docs-anatomy" label="Overview Tabs anatomy" headings={data.anatomyHeadings}
              rows={data.anatomy.map(([index, part, detail]) => [index, part, wrapTokenPath(detail)])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="items" tabIndex={-1} aria-labelledby="overview-tabs-properties-title">
          <SectionCardTitle headingId="overview-tabs-properties-title" icon={propertiesIcon} action={<Badge>None</Badge>}>Properties</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="overview-tabs-docs-properties" label="Overview Tabs properties" headings={data.propertiesHeadings} rows={data.properties} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="overview-tabs-tokens-title">
          <SectionCardTitle headingId="overview-tabs-tokens-title" icon={packageIcon} action={<Badge>1 raw value</Badge>}>Tokens</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="overview-tabs-docs-tokens" label="Overview Tabs tokens" headings={data.tokensHeadings}
              rows={data.tokens.map(([part, token, note]) => [part, wrapTokenPath(token), note])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="overview-tabs-context-title">
          <SectionCardTitle headingId="overview-tabs-context-title" icon={contextIcon} action={<Badge>3 headers</Badge>}>In Context</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.contextIntro}</p>
            <DesignSystemTable className="overview-tabs-docs-context" label="Overview Tabs in context" headings={data.contextHeadings}
              rows={data.context.map(([variant, example, count]) => [variant, example, <span className="docs-muted">{count}</span>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="usage" tabIndex={-1} aria-labelledby="overview-tabs-usage-title">
          <SectionCardTitle headingId="overview-tabs-usage-title" icon={checkIcon}>Usage Guidelines</SectionCardTitle>
          <div className="docs-section-body docs-guidelines">
            {data.guidelines.flatMap(([doText, dontText]) => [
              <article className="docs-example-card" key={doText}><Badge tone="success">Do</Badge><p>{doText}</p></article>,
              <article className="docs-example-card" key={dontText}><Badge tone="error">Don't</Badge><p>{dontText}</p></article>,
            ])}
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="accessibility" tabIndex={-1} aria-labelledby="overview-tabs-accessibility-title">
          <SectionCardTitle headingId="overview-tabs-accessibility-title" icon={searchIcon} action={<Badge>WCAG 2.2</Badge>}>Accessibility</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="overview-tabs-docs-accessibility" label="Overview Tabs accessibility" headings={data.accessibilityHeadings}
              rows={data.accessibility.map(([check, detail, status]) => [check, detail, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="overview-tabs-audit-title">
          <SectionCardTitle headingId="overview-tabs-audit-title" icon={contextIcon} action={<Badge>For review</Badge>}>Audit Notes</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.auditIntro}</p>
            <DesignSystemTable className="docs-table--audit overview-tabs-docs-audit" label="Overview Tabs audit notes" headings={data.auditHeadings}
              rows={data.audit.map(([finding, where, details, status]) => [finding, where, details, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>
      </div>
    </main>
  </div>
}
