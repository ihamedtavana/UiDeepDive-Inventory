import { useState } from 'react'
import type { DateRange } from './CustomDateRange'
import { OverviewTabsDefault } from './OverviewTabsDefault'
import type { Period } from './Tab'
import { exportDesignSystemCsv } from './exportDesignSystemCsv'
import { preview } from './overviewTabsDocumentationData'

export function OverviewTabsPreview() {
  const [period, setPeriod] = useState<Period>(preview.period)
  const [customRange, setCustomRange] = useState<DateRange | null>(null)

  return <figure className="overview-tabs-docs-preview">
    <OverviewTabsDefault period={period} onSelect={setPeriod} warehouse={preview.warehouse}
      customRange={customRange} onCustomRange={setCustomRange} rangeSeparator=" – "
      onExport={range => exportDesignSystemCsv('coretech-overview-tabs-preview.csv', [
        ['Warehouse', 'Period', 'Date Range'], [preview.warehouse, customRange ? 'Custom' : period, range],
      ])} />
    <figcaption>{preview.name}</figcaption>
  </figure>
}
