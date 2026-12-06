import { Button } from './Button'
import { Badge } from './Badge'
import { SectionCard } from './SectionCard'
import { PercentageContainer } from './PercentageContainer'
export type ShelfStatus = 'low' | 'out'
export type Shelf = { code: string; name: string; description: string; icon: string; percentage: number; available: string; out: string; reserved: string; status?: ShelfStatus }
export function ShelfCard({ shelf, headingId, variant = 'dashboard', onViewShelf }: {
  shelf: Shelf
  headingId?: string
  variant?: 'dashboard' | 'documentation'
  onViewShelf?: () => void
}) {
  const Title = headingId ? 'h3' : 'span'
  const isDocumentation = variant === 'documentation'
  const name = isDocumentation ? shelf.name : `Shelf ${shelf.code}`
  return <SectionCard className="shelf-card" aria-labelledby={headingId}>
    {!isDocumentation && <div className="card-title"><div><Title id={headingId} className="card-title-label">{name}</Title></div>{shelf.status === 'low' && <Badge tone="warning">Low Stock</Badge>}{shelf.status === 'out' && <Badge tone="error">Out Of Stock</Badge>}</div>}
    <div className="shelf-identity"><div className="shelf-icon"><img src={shelf.icon} alt="" /></div><div>{isDocumentation ? <Title id={headingId} className="shelf-name">{shelf.name}</Title> : <strong>{shelf.name}</strong>}<p>{shelf.description}</p></div></div>
    <div className="shelf-health"><div><span>Stock health</span><span>{shelf.percentage}%</span></div><PercentageContainer percentage={shelf.percentage} size="medium" label={`${name} stock health`} /></div>
    <div className="shelf-stats">{[[shelf.available,'Available'],[shelf.out,'Out Stock'],[shelf.reserved,'Reserved']].map(([value,label])=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
    <Button className="shelf-action" onClick={onViewShelf} inert={!onViewShelf} aria-label={isDocumentation ? `View ${name} shelf` : `View ${name}`}>View Shelf</Button>
  </SectionCard>
}
