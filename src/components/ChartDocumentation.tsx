import './ChartDocumentation.css'
import { Badge, type BadgeTone } from './Badge'
import { ChartTooltip } from './ChartTooltip'
import { DesignSystemNavigation } from './DesignSystemNavigation'
import { DesignSystemPageHeader } from './DesignSystemPageHeader'
import { DesignSystemTable } from './DesignSystemTable'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { TopNavigation } from './TopNavigation'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import * as data from './chartDocumentationData'
import contextIcon from '../assets/design-system/audit.svg'
import checkIcon from '../assets/design-system/layout-check.svg'
import packageIcon from '../assets/design-system/layout-package.svg'
import searchIcon from '../assets/design-system/search.svg'
import propertiesIcon from '../assets/design-system/shipment-properties.svg'

const page = 'Chart'
const sections = [['Overview', 'overview'], ['Anatomy', 'anatomy'], ['Items', 'items'], ['Usage', 'usage'], ['Accessibility', 'accessibility']] as const
const bars = [
  { label: 'Bar · In', series: 'incoming', isActive: false },
  { label: 'Bar · In · Active', series: 'incoming', isActive: true },
  { label: 'Bar · Out', series: 'outgoing', isActive: false },
  { label: 'Bar · Out · Active', series: 'outgoing', isActive: true },
] as const
const sample = { label: 'Oct 2026', incoming: 2470, outbound: 2310 }
const statusTones = {
  Required: 'warning', Check: 'error', Fail: 'error', Warning: 'warning', Info: 'info',
  Error: 'error', 'Not tokenized': 'warning',
} satisfies Record<string, BadgeTone>

function exportDocumentation() {
  exportDesignSystemCsv('coretech-chart.csv', [
    ['Metric', 'Value'], ...data.metrics.map(([value, label]) => [label, value]), [],
    ['Bar', 'Series', 'State'], ...bars.map(({ label, series, isActive }) => [label, series === 'incoming' ? 'In' : 'Out', isActive ? 'Active' : 'Default']), [],
    ['Period', 'In', 'Out'], [sample.label, String(sample.incoming), String(sample.outbound)], [],
    data.anatomyHeadings, ...data.anatomy, [],
    data.propertiesHeadings, ...data.properties, [],
    data.tokensHeadings, ...data.tokens, [],
    data.contextHeadings, ...data.context, [],
    ['Do', "Don't"], ...data.guidelines, [],
    data.accessibilityHeadings, ...data.accessibility, [],
    data.auditHeadings, ...data.audit,
  ])
}

export function ChartDocumentation() {
  return <div className="app-shell docs-shell chart-documentation">
    <DesignSystemNavigation page={page} />
    <main aria-labelledby="chart-title">
      <TopNavigation variant="design-system" section="Components" page={page} />
      <div className="docs-content" id="overview" tabIndex={-1}>
        <DesignSystemPageHeader title={page} headingId="chart-title" section="Components" status="In review"
          description={data.description} sections={sections} onExport={exportDocumentation} />

        <SectionCard className="docs-section" aria-labelledby="chart-overview-title">
          <SectionCardTitle headingId="chart-overview-title" icon={packageIcon} action={<Badge>Inventory movement</Badge>}>Overview</SectionCardTitle>
          <div className="docs-section-body">
            <div className="chart-docs-previews">
              {bars.map(({ label, series, isActive }) => <figure key={label}>
                <span className={`chart-bar ${series}${isActive ? ' is-active' : ''}`} aria-hidden="true" />
                <figcaption>{label}</figcaption>
              </figure>)}
              <figure aria-describedby="chart-tooltip-example">
                <ChartTooltip id="chart-tooltip-example" {...sample} />
                <figcaption>Chart Tooltip</figcaption>
              </figure>
            </div>
            <dl className="docs-metrics">
              {data.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <p>{data.overviewNote}</p>
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="anatomy" tabIndex={-1} aria-labelledby="chart-anatomy-title">
          <SectionCardTitle headingId="chart-anatomy-title" icon={searchIcon} action={<Badge>2 components</Badge>}>Anatomy</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="chart-docs-anatomy" label="Chart anatomy" headings={data.anatomyHeadings} rows={data.anatomy} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="items" tabIndex={-1} aria-labelledby="chart-properties-title">
          <SectionCardTitle headingId="chart-properties-title" icon={propertiesIcon} action={<Badge>5 properties</Badge>}>Properties</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="chart-docs-properties" label="Chart properties" headings={data.propertiesHeadings} rows={data.properties} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="chart-tokens-title">
          <SectionCardTitle headingId="chart-tokens-title" icon={packageIcon} action={<Badge>All tokenized</Badge>}>Tokens</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="chart-docs-tokens" label="Chart tokens" headings={data.tokensHeadings} rows={data.tokens} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="chart-context-title">
          <SectionCardTitle headingId="chart-context-title" icon={contextIcon} action={<Badge>3 tooltips</Badge>}>In Context</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.contextIntro}</p>
            <DesignSystemTable className="chart-docs-context" label="Chart components in context" headings={data.contextHeadings}
              rows={data.context.map(([variant, example, count]) => [variant, example, <span className="docs-muted">{count}</span>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="usage" tabIndex={-1} aria-labelledby="chart-usage-title">
          <SectionCardTitle headingId="chart-usage-title" icon={checkIcon}>Usage Guidelines</SectionCardTitle>
          <div className="docs-section-body docs-guidelines">
            {data.guidelines.flatMap(([doText, dontText]) => [
              <article className="docs-example-card" key={doText}><Badge tone="success">Do</Badge><p>{doText}</p></article>,
              <article className="docs-example-card" key={dontText}><Badge tone="error">Don't</Badge><p>{dontText}</p></article>,
            ])}
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="accessibility" tabIndex={-1} aria-labelledby="chart-accessibility-title">
          <SectionCardTitle headingId="chart-accessibility-title" icon={searchIcon} action={<Badge>WCAG 2.2</Badge>}>Accessibility</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="chart-docs-accessibility" label="Chart accessibility" headings={data.accessibilityHeadings}
              rows={data.accessibility.map(([check, detail, status]) => [check, detail, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="chart-audit-title">
          <SectionCardTitle headingId="chart-audit-title" icon={contextIcon} action={<Badge>For review</Badge>}>Audit Notes</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.auditIntro}</p>
            <DesignSystemTable className="docs-table--audit chart-docs-audit" label="Chart audit notes" headings={data.auditHeadings}
              rows={data.audit.map(([finding, where, detail, severity]) => [finding, where, detail, <Badge tone={statusTones[severity]}>{severity}</Badge>])} />
          </div>
        </SectionCard>
      </div>
    </main>
  </div>
}
