import { DesignSystemNavigation } from './DesignSystemNavigation'
import { DesignSystemPageHeader } from './DesignSystemPageHeader'
import { DesignSystemTable } from './DesignSystemTable'
import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { TopNavigation } from './TopNavigation'
import { type DraftComponentDoc, type DraftComponentName } from './draftComponentDocumentationData'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import anatomyIcon from '../assets/design-system/shipment-properties.svg'
import overviewIcon from '../assets/design-system/layout-package.svg'
import usageIcon from '../assets/design-system/layout-check.svg'

const figmaFile = 'https://www.figma.com/design/7mKvYS6GfWwRv0NcpUxYGz/T01---Ui-Deep-Dive---Tea-A--D'
const sections = [
  ['Overview', 'overview'],
  ['Anatomy', 'anatomy'],
  ['States', 'states'],
  ['Usage', 'usage'],
  ['Accessibility', 'accessibility'],
] as const

type Props = { doc: DraftComponentDoc & { name: DraftComponentName } }

export function DraftComponentDocumentation({ doc }: Props) {
  const { name, slug, description, figmaNode, anatomy, states, usage, accessibility, related } = doc
  const figmaUrl = `${figmaFile}?node-id=${figmaNode}`
  const tables = [
    { title: 'Anatomy', id: 'anatomy', heading: 'Part', rows: anatomy },
    { title: 'States', id: 'states', heading: 'State', rows: states },
  ]

  function exportDocumentation() {
    exportDesignSystemCsv(`coretech-${slug}.csv`, [
      ['Section', 'Item', 'Details'],
      ['Overview', name, description],
      ['Overview', 'Figma', figmaUrl],
      ...anatomy.map(([label, detail]) => ['Anatomy', label, detail]),
      ...states.map(([label, detail]) => ['States', label, detail]),
      ['Usage', name, usage],
      ['Accessibility', name, accessibility],
    ])
  }

  return <div className="app-shell docs-shell">
    <DesignSystemNavigation page={name} />
    <main aria-labelledby="component-title">
      <TopNavigation variant="design-system" section="Components" page={name} />
      <div className="docs-content" id="overview" tabIndex={-1}>
        <DesignSystemPageHeader title={name} headingId="component-title" section="Components" status="In progress"
          description={description} sections={sections} onExport={exportDocumentation} />
        <SectionCard className="docs-section" aria-labelledby="component-overview-title">
          <SectionCardTitle headingId="component-overview-title" icon={overviewIcon}>Overview</SectionCardTitle>
          <div className="docs-section-body">
            <p><a href={figmaUrl}>View {name} in Figma</a></p>
            {related && <ul aria-label="Related components">
              {related.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}
            </ul>}
          </div>
        </SectionCard>
        {tables.map(({ id, title, heading, rows }) => <SectionCard key={id} className="docs-section" id={id} tabIndex={-1} aria-labelledby={`${id}-title`}>
          <SectionCardTitle headingId={`${id}-title`} icon={anatomyIcon}>{title}</SectionCardTitle>
          <div className="docs-section-body">
            <DesignSystemTable className="" label={`${name} ${title.toLowerCase()}`} headings={[heading, 'Description']}
              rows={rows} renderRowHeading={label => label} />
          </div>
        </SectionCard>)}
        <SectionCard className="docs-section" id="usage" tabIndex={-1} aria-labelledby="usage-title">
          <SectionCardTitle headingId="usage-title" icon={usageIcon}>Usage</SectionCardTitle>
          <div className="docs-section-body"><p>{usage}</p></div>
        </SectionCard>
        <SectionCard className="docs-section" id="accessibility" tabIndex={-1} aria-labelledby="accessibility-title">
          <SectionCardTitle headingId="accessibility-title" icon={usageIcon}>Accessibility</SectionCardTitle>
          <div className="docs-section-body"><p>{accessibility}</p></div>
        </SectionCard>
      </div>
    </main>
  </div>
}
