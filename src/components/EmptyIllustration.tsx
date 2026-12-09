import { emptyIllustrations, orbitAssets, type EmptyIllustrationDesign, type EmptyIllustrationType } from './emptyIllustrations'
import './EmptyState.css'

const rowPositions = ['top', 'highlighted', 'bottom', 'incoming'] as const
const chartBars = [28, 44, 34, 62, 48, 76, 40, 54]
const orbitDots = [['top', 106, 8], ['left', 14, 64], ['right', 214, 70]] as const

function renderArtwork(design: EmptyIllustrationDesign) {
  switch (design.kind) {
    case 'rows':
      return rowPositions.map(position => <div className={`empty-art-row empty-art-row--${position}`} key={position}>
        <span className="empty-art-tile"><img src={position === 'highlighted' ? design.highlight ?? design.icon : design.icon} alt="" /></span>
        <span className="empty-art-row-copy"><i /><i /></span><i className="empty-art-row-pill" />
      </div>)
    case 'orbit':
      return <>
        <img className="empty-art-ring" src={orbitAssets.ring} alt="" width={140} height={140} />
        <img className="empty-art-ring-inner" src={orbitAssets.dashedRing} alt="" width={116} height={116} />
        <div className="empty-art-orbit">
          {design.satellites.map(([icon, x, y]) => <span key={icon} className="empty-art-tile empty-art-satellite" style={{ left: x, top: y }}><img src={icon} alt="" /></span>)}
        </div>
        {orbitDots.map(([key, x, y]) => <img className="empty-art-dot" key={key} style={{ left: x, top: y }} src={orbitAssets.dot} alt="" />)}
        <span className="empty-art-tile empty-art-center"><img src={design.icon} alt="" /></span>
      </>
    case 'bins':
      return <><div className="empty-art-bins">{Array.from({ length: 12 }, (_, index) => <i key={index} />)}</div>
        <span className="empty-art-tile empty-art-bin-icon"><img src={design.icon} alt="" /></span></>
    case 'chart':
    case 'reports':
      return <><div className="empty-art-chart">{chartBars.map(height => <i key={height} style={{ height }} />)}</div>
        {design.kind === 'reports' && <span className="empty-art-tile empty-art-report-icon"><img src={design.icon} alt="" /></span>}</>
  }
}

export function EmptyIllustration({ type, motion = 'animated' }: { type: EmptyIllustrationType; motion?: 'animated' | 'static' }) {
  const design = emptyIllustrations[type]
  return <div className="empty-illustration" data-type={type} data-kind={design.kind} data-motion={motion} aria-hidden="true">
    {renderArtwork(design)}
  </div>
}
