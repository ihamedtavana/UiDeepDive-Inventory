import './ShelfCardDocumentation.css'
import { Badge, type BadgeTone } from './Badge'
import { DesignSystemNavigation } from './DesignSystemNavigation'
import { DesignSystemPageHeader } from './DesignSystemPageHeader'
import { DesignSystemTable } from './DesignSystemTable'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { ShelfCardPreview, shelfCardExamples } from './ShelfCardPreview'
import { TopNavigation } from './TopNavigation'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import * as data from './shelfCardDocumentationData'
import { wrapTokenPath } from './wrapTokenPath'
import contextIcon from '../assets/design-system/audit.svg'
import checkIcon from '../assets/design-system/layout-check.svg'
import contentIcon from '../assets/design-system/button-content.svg'
import packageIcon from '../assets/design-system/layout-package.svg'
import searchIcon from '../assets/design-system/search.svg'
import propertiesIcon from '../assets/design-system/shipment-properties.svg'

const page = 'Shelf Card'
const sections = [['Overview', 'overview'], ['Anatomy', 'anatomy'], ['Items', 'items'], ['Usage', 'usage'], ['Accessibility', 'accessibility']] as const
const statusTones = {
  Required: 'warning', Fail: 'error', Warning: 'warning', Info: 'info', Error: 'error', 'Not tokenized': 'warning',
} satisfies Record<string, BadgeTone>

function exportDocumentation() {
  exportDesignSystemCsv('coretech-shelf-card.csv', [
    ['Metric', 'Value'], ...data.metrics.map(([value, label]) => [label, value]), [],
    ['Example', 'Shelf name', 'Subtitle', 'Stock health', 'Available', 'Out Stock', 'Reserved'],
    ...shelfCardExamples.map(shelf => [shelf.caption, shelf.name, shelf.description, `${shelf.percentage}%`, shelf.available, shelf.out, shelf.reserved]), [],
    data.anatomyHeadings, ...data.anatomy, [],
    data.propertiesHeadings, ...data.properties, [],
    data.tokensHeadings, ...data.tokens, [],
    data.contextHeadings, ...data.context, [],
    ['Do', "Don't"], ...data.guidelines, [],
    data.contentHeadings, ...data.content, [],
    data.accessibilityHeadings, ...data.accessibility, [],
    data.auditHeadings, ...data.audit,
  ])
}

export function ShelfCardDocumentation() {
  return <div className="app-shell docs-shell shelf-card-documentation">
    <DesignSystemNavigation page={page} />
    <main aria-labelledby="shelf-card-title">
      <TopNavigation variant="design-system" section="Components" page={page} />
      <div className="docs-content" id="overview" tabIndex={-1}>
        <DesignSystemPageHeader title={page} headingId="shelf-card-title" section="Components" status="In review"
          description={data.description} sections={sections} onExport={exportDocumentation} />

        <SectionCard className="docs-section" aria-labelledby="shelf-card-overview-title">
          <SectionCardTitle headingId="shelf-card-overview-title" icon={packageIcon} action={<Badge>Warehouse Storage</Badge>}>Overview</SectionCardTitle>
          <div className="docs-section-body">
            <ShelfCardPreview />
            <dl className="docs-metrics">
              {data.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <p>{data.overviewNote}</p>
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="anatomy" tabIndex={-1} aria-labelledby="shelf-card-anatomy-title">
          <SectionCardTitle headingId="shelf-card-anatomy-title" icon={searchIcon} action={<Badge>6 parts</Badge>}>Anatomy</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shelf-card-docs-anatomy" label="Shelf Card anatomy" headings={data.anatomyHeadings}
              rows={data.anatomy.map(([index, part, detail]) => [index, part, wrapTokenPath(detail)])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="items" tabIndex={-1} aria-labelledby="shelf-card-properties-title">
          <SectionCardTitle headingId="shelf-card-properties-title" icon={propertiesIcon} action={<Badge>3 properties</Badge>}>Properties</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shelf-card-docs-properties" label="Shelf Card properties" headings={data.propertiesHeadings} rows={data.properties} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shelf-card-tokens-title">
          <SectionCardTitle headingId="shelf-card-tokens-title" icon={packageIcon} action={<Badge>3 raw values</Badge>}>Tokens</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shelf-card-docs-tokens" label="Shelf Card tokens" headings={data.tokensHeadings}
              rows={data.tokens.map(([part, token, note]) => [part, wrapTokenPath(token), note])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shelf-card-context-title">
          <SectionCardTitle headingId="shelf-card-context-title" icon={contextIcon} action={<Badge>24 nested</Badge>}>In Context</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.contextIntro}</p>
            <DesignSystemTable className="shelf-card-docs-context" label="Shelf Card in context" headings={data.contextHeadings}
              rows={data.context.map(([variant, example, count]) => [variant, example, <span className="docs-muted">{count}</span>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="usage" tabIndex={-1} aria-labelledby="shelf-card-usage-title">
          <SectionCardTitle headingId="shelf-card-usage-title" icon={checkIcon}>Usage Guidelines</SectionCardTitle>
          <div className="docs-section-body docs-guidelines">
            {data.guidelines.flatMap(([doText, dontText]) => [
              <article className="docs-example-card" key={doText}><Badge tone="success">Do</Badge><p>{doText}</p></article>,
              <article className="docs-example-card" key={dontText}><Badge tone="error">Don't</Badge><p>{dontText}</p></article>,
            ])}
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shelf-card-content-title">
          <SectionCardTitle headingId="shelf-card-content-title" icon={contentIcon} action={<Badge>Labels</Badge>}>Content</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shelf-card-docs-content" label="Shelf Card content" headings={data.contentHeadings} rows={data.content} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" id="accessibility" tabIndex={-1} aria-labelledby="shelf-card-accessibility-title">
          <SectionCardTitle headingId="shelf-card-accessibility-title" icon={searchIcon} action={<Badge>WCAG 2.2</Badge>}>Accessibility</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="shelf-card-docs-accessibility" label="Shelf Card accessibility" headings={data.accessibilityHeadings}
              rows={data.accessibility.map(([check, detail, status]) => [check, detail, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>

        <SectionCard className="docs-section" aria-labelledby="shelf-card-audit-title">
          <SectionCardTitle headingId="shelf-card-audit-title" icon={contextIcon} action={<Badge>For review</Badge>}>Audit Notes</SectionCardTitle>
          <div className="docs-section-body">
            <p>{data.auditIntro}</p>
            <DesignSystemTable className="docs-table--audit shelf-card-docs-audit" label="Shelf Card audit notes" headings={data.auditHeadings}
              rows={data.audit.map(([finding, where, details, status]) => [finding, where, details, <Badge tone={statusTones[status]}>{status}</Badge>])} />
          </div>
        </SectionCard>
      </div>
    </main>
  </div>
}
