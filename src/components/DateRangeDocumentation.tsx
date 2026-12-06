import './DateRangeDocumentation.css'
import { Badge, type BadgeTone } from './Badge'
import { DateRangePreview } from './DateRangePreview'
import { DesignSystemNavigation } from './DesignSystemNavigation'
import { DesignSystemPageHeader } from './DesignSystemPageHeader'
import { DesignSystemTable } from './DesignSystemTable'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { TopNavigation } from './TopNavigation'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import * as data from './dateRangeDocumentationData'
import contextIcon from '../assets/design-system/audit.svg'
import checkIcon from '../assets/design-system/layout-check.svg'
import packageIcon from '../assets/design-system/layout-package.svg'
import searchIcon from '../assets/design-system/search.svg'
import propertiesIcon from '../assets/design-system/shipment-properties.svg'

const page = 'Date Range'
const sections = [['Overview', 'overview'], ['Anatomy', 'anatomy'], ['Items', 'items'], ['Usage', 'usage'], ['Accessibility', 'accessibility']] as const
const statusTones = {
  Required: 'warning', Fail: 'error', Warning: 'warning', Info: 'info', 'Not tokenized': 'warning',
} satisfies Record<string, BadgeTone>

function exportDocumentation() {
  exportDesignSystemCsv('coretech-date-range.csv', [
    ['Metric', 'Value'], ...data.metrics.map(([value, label]) => [label, value]), [],
    ['Preview', 'Start date', 'End date'], [data.previewName, data.exampleRange.start, data.exampleRange.end], [],
    data.anatomyHeadings, ...data.anatomy, [],
    data.propertiesHeadings, ...data.properties, [],
    data.tokensHeadings, ...data.tokens, [],
    data.contextHeadings, ...data.context, [],
    ['Do', "Don't"], ...data.guidelines, [],
    data.accessibilityHeadings, ...data.accessibility, [],
    data.auditHeadings, ...data.audit,
  ])
}

export function DateRangeDocumentation() {
  return <div className="app-shell docs-shell date-range-documentation">
    <DesignSystemNavigation page={page} />
    <main aria-labelledby="date-range-title">
      <TopNavigation variant="design-system" section="Components" page={page} />
      <div className="docs-content" id="overview" tabIndex={-1}>
        <DesignSystemPageHeader title={page} headingId="date-range-title" section="Components" status="In review"
          description={data.description} sections={sections} onExport={exportDocumentation} />

        <SectionCard className="docs-section" aria-labelledby="date-range-overview-title">
          <SectionCardTitle headingId="date-range-overview-title" icon={packageIcon} action={<Badge>Period selector</Badge>}>Overview</SectionCardTitle>
          <div className="docs-section-body">
            <DateRangePreview />
            <dl className="docs-metrics">
              {data.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <p>{data.overviewNote}</p>
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="anatomy" tabIndex={-1} aria-labelledby="date-range-anatomy-title">
          <SectionCardTitle headingId="date-range-anatomy-title" icon={searchIcon} action={<Badge>5 parts</Badge>}>Anatomy</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="date-range-docs-anatomy" label="Date Range anatomy" headings={data.anatomyHeadings} rows={data.anatomy} rowHeadingColumn={1} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="items" tabIndex={-1} aria-labelledby="date-range-properties-title">
          <SectionCardTitle headingId="date-range-properties-title" icon={propertiesIcon} action={<Badge>None</Badge>}>Properties</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="date-range-docs-properties" label="Date Range properties" headings={data.propertiesHeadings} rows={data.properties} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="date-range-tokens-title">
          <SectionCardTitle headingId="date-range-tokens-title" icon={packageIcon} action={<Badge>2 unstyled texts</Badge>}>Tokens</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="date-range-docs-tokens" label="Date Range tokens" headings={data.tokensHeadings} rows={data.tokens} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="date-range-context-title">
          <SectionCardTitle headingId="date-range-context-title" icon={contextIcon} action={<Badge>Not used</Badge>}>In Context</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.contextIntro}</p>
            <DesignSystemTable className="date-range-docs-context" label="Date Range in context" headings={data.contextHeadings}
              rows={data.context.map(([variant, example, count]) => [variant, example, <span className="docs-muted">{count}</span>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="usage" tabIndex={-1} aria-labelledby="date-range-usage-title">
          <SectionCardTitle headingId="date-range-usage-title" icon={checkIcon}>Usage Guidelines</SectionCardTitle>
          <div className="docs-section-body docs-guidelines">
            {data.guidelines.flatMap(([doText, dontText]) => [
              <article className="docs-example-card" key={doText}><Badge tone="success">Do</Badge><p>{doText}</p></article>,
              <article className="docs-example-card" key={dontText}><Badge tone="error">Don't</Badge><p>{dontText}</p></article>,
            ])}
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="accessibility" tabIndex={-1} aria-labelledby="date-range-accessibility-title">
          <SectionCardTitle headingId="date-range-accessibility-title" icon={searchIcon} action={<Badge>WCAG 2.2</Badge>}>Accessibility</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="date-range-docs-accessibility" label="Date Range accessibility" headings={data.accessibilityHeadings}
              rows={data.accessibility.map(([check, detail, status]) => [check, detail, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="date-range-audit-title">
          <SectionCardTitle headingId="date-range-audit-title" icon={contextIcon} action={<Badge>For review</Badge>}>Audit Notes</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.auditIntro}</p>
            <DesignSystemTable className="docs-table--audit date-range-docs-audit" label="Date Range audit notes" headings={data.auditHeadings}
              rows={data.audit.map(([finding, where, details, status]) => [finding, where, details, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>
      </div>
    </main>
  </div>
}
