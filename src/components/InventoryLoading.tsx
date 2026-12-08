import { SectionCard } from './SectionCard'
import { SectionCardTitle } from './SectionCardTitle'
import { SyncStatus } from './SyncStatus'
import homeIcon from '../assets/imgHome02.svg'
import productsIcon from '../assets/remaining2_imgPackage.svg'
import chartIcon from '../assets/remaining1_imgBarChart11.svg'
import trendIcon from '../assets/remaining1_imgTrendUp01.svg'
import truckIcon from '../assets/remaining1_imgTruck2.svg'
import './InventoryLoading.css'

type Props =
  | { variant: 'dashboard'; warehouse: string }
  | { variant: 'shelf'; shelf: string }
  | { variant: 'warehouse-picker' }
  | { variant: 'shipments' }

const productColumns = [90, 70, 40, 40, 70, 50]
const movementColumns = [70, 32, 60]

function blocks(widths: number[], height: number, className = 'loading-parts') {
  return <div className={className}>{widths.map((width, index) => <i className="loading-block" key={index} style={{ width, height }} />)}</div>
}

function table(title: string, icon: string, columns: number[], rows: number, controls: number[] = []) {
  return <SectionCard className="loading-table">
    <SectionCardTitle icon={icon} action={controls.length > 0 ? blocks(controls, 32) : undefined}>{title}</SectionCardTitle>
    <div className="loading-table-content">
      {blocks([columns.length === 6 ? 300 : 200, ...columns], 8, 'loading-table-head')}
      {Array.from({ length: rows }, (_, index) => <div className="loading-table-row" key={index}>
        <i className="loading-block loading-table-image" />
        <div className="loading-stack">{blocks([180], 10)}{blocks([110], 8)}</div>
        {blocks(columns, 10, 'loading-row-quantities')}
      </div>)}
    </div>
  </SectionCard>
}

function cards(count: number, variant: 'kpi' | 'shelf' | 'bin') {
  return <div className={`loading-card-grid loading-card-grid--${variant}`}>
    {Array.from({ length: count }, (_, index) => <SectionCard key={index} className={`loading-card loading-card--${variant}`}>
      {variant === 'bin' ? <>
        <div className="loading-bin-id">{blocks([60], 10)}{blocks([44], 20)}</div>
        <div className="loading-bin-product">{blocks([112], 56)}{blocks([112], 14)}</div>
        <div className="loading-stack">{blocks([140], 10)}{blocks([60], 8)}</div>
      </> : <>
        <div className="loading-card-title">{variant === 'kpi' ? <>{blocks([16], 16)}{blocks([96], 10)}</> : blocks([60], 10)}</div>
        <div className="loading-card-body">
          {variant === 'kpi' ? blocks([88], 24) : <>
            <div className="loading-parts">{blocks([32], 32)}<div className="loading-stack">{blocks([110], 10)}{blocks([140], 8)}</div></div>
            {blocks([60], 8)}<i className="loading-block loading-shelf-stock" />
          </>}
          <div className="loading-metrics">{[0, 1, 2].map(metric => <div className="loading-stack" key={metric}>{blocks([36], 12)}{blocks([52], 8)}</div>)}</div>
          {variant === 'shelf' && <i className="loading-block loading-shelf-button" />}
        </div>
      </>}
    </SectionCard>)}
  </div>
}

function warehouseOverview() {
  return <SectionCard>
    <SectionCardTitle icon={homeIcon}>Warehouse Overview</SectionCardTitle>
    <div className="loading-section-body">
      <div className="loading-overview-metrics">
        {[0, 1, 2, 3].map(metric => <div className="loading-stack" key={metric}>{blocks([24], 24)}{blocks([80], 8)}</div>)}
        <div className="loading-stack">{blocks([90], 24)}{blocks([200], 16)}</div>
      </div>
      {cards(8, 'shelf')}
    </div>
  </SectionCard>
}

function inventoryActivity() {
  return <div className="loading-activity">
    <div className="loading-activity-stack">
      <SectionCard>
        <SectionCardTitle icon={chartIcon}>Inventory movement</SectionCardTitle>
        <div className="loading-section-body">
          <div className="loading-chart-metrics">{[0, 1, 2, 3].map(metric => <div className="loading-stack" key={metric}>{blocks([56], 24)}{blocks([64], 8)}</div>)}</div>
          <div className="loading-chart-columns">{[[110, 120], [140, 130], [100, 120], [150, 135], [125, 140], [160, 150]].map(([incoming, outgoing]) => <div key={incoming}>
            <i className="loading-block" style={{ height: incoming }} /><i className="loading-block" style={{ height: outgoing }} />
          </div>)}</div>
        </div>
      </SectionCard>
      {table('Recent stock movements', trendIcon, movementColumns, 4)}
    </div>
    <SectionCard>
      <SectionCardTitle icon={truckIcon}>Shipments On Road</SectionCardTitle>
      <div className="loading-shipments loading-section-body">{[0, 1, 2].map(shipment => <div className="loading-stack" key={shipment}>
        <div className="loading-shipment-summary"><div className="loading-stack">{blocks([70], 12)}{blocks([120], 8)}{blocks([56], 18)}</div>{blocks([96], 52)}</div>
        <i className="loading-block loading-shipment-progress" />{blocks([48, 48, 48], 10)}
      </div>)}</div>
    </SectionCard>
  </div>
}

export function InventoryLoading(props: Props) {
  if (props.variant === 'warehouse-picker' || props.variant === 'shipments') {
    const isWarehousePicker = props.variant === 'warehouse-picker'
    const title = isWarehousePicker ? 'Switch warehouse' : 'Shipments on road'
    return <section className="loading-workspace" aria-busy="true" aria-label={`Loading ${title.toLowerCase()}`}>
      <div className={isWarehousePicker ? 'warehouse-switch-workspace' : 'shipments-workspace'} data-view="list" aria-hidden="true">
        <div className={isWarehousePicker ? 'warehouse-list-panel' : 'shipment-list-panel'}>
          <div className={isWarehousePicker ? 'warehouse-switch-heading' : 'shipment-panel-heading'}>
            <i className="loading-block loading-workspace-back" />
            <div className="loading-stack"><h1>{title}</h1>{blocks([152], 8)}</div>
          </div>
          <div className={isWarehousePicker ? 'warehouse-search' : 'shipment-search'}>
            <i className="loading-block loading-workspace-search" />
            <div className="divider" />
          </div>
          <div className={isWarehousePicker ? 'warehouse-list-caption' : 'shipment-list-caption'}>{blocks([96], 12)}{blocks([24], 24)}</div>
          <div className={isWarehousePicker ? 'warehouse-list' : 'shipment-list'}>
            {Array.from({ length: 4 }, (_, index) => <SectionCard className="loading-workspace-card" key={index}>
              <i className="loading-block loading-workspace-image" />
              <div className="loading-stack">{blocks([112], 12)}{blocks([88], 8)}{blocks([40, 52], 16)}</div>
            </SectionCard>)}
          </div>
        </div>
        <div className={`loading-workspace-map ${isWarehousePicker ? 'warehouse-map' : 'shipment-route-map'}`}>
          <i className="loading-block loading-workspace-map-key" />
        </div>
        {isWarehousePicker && <div className="switch-action-bar loading-workspace-card">
          {blocks([32, 96], 32)}
          <i className="loading-block loading-workspace-search" />
        </div>}
      </div>
    </section>
  }
  return <section aria-busy="true" aria-label={props.variant === 'dashboard' ? 'Loading inventory dashboard' : `Loading shelf ${props.shelf}`}>
    <div className="inventory-loading" aria-hidden="true">
      {props.variant === 'dashboard' ? <>
        <div className="loading-page-header"><div className="loading-parts"><h2>{props.warehouse}</h2><SyncStatus state="Syncing" /></div>{blocks([120, 300, 88], 32)}</div>
        {cards(4, 'kpi')}
        {warehouseOverview()}
        {table('Needs Restock', productsIcon, [90, 60, 60, 70], 4, [60, 60])}
        {inventoryActivity()}
        {table('Products', productsIcon, productColumns, 5, [232, 300, 100])}
      </> : <>
        <div className="loading-page-header"><div className="loading-parts">{blocks([100, 36], 36)}<div className="loading-stack">{blocks([48], 8)}{blocks([120], 12)}</div></div></div>
        <SectionCard className="loading-shelf-summary">{blocks([70, 110, 260], 20)}{blocks([44, 44, 44, 44], 8)}</SectionCard>
        {cards(12, 'bin')}
        {table(`Recent movements · Shelf ${props.shelf}`, trendIcon, movementColumns, 4)}
        {table(`Products · Shelf ${props.shelf}`, productsIcon, productColumns, 4)}
      </>}
    </div>
  </section>
}
