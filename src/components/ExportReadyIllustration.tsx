import paper from '../assets/export-ready-page.svg'
import fold from '../assets/export-ready-fold.svg'
import paperShadow from '../assets/export-ready-shadow.svg'
import paperDisc from '../assets/export-ready-disc.svg'
import paperStamp from '../assets/export-ready-stamp.svg'
import paperCheck from '../assets/export-ready-check.svg?raw'
import sparks from '../assets/export-ready-sparks.svg'
import './ExportIllustration.css'

const checkPath = paperCheck.match(/\sd="([^"]+)"/)?.[1]

export function ExportReadyIllustration() {
  return <div className="export-illustration" data-variant="ready" aria-hidden="true">
    <img className="export-illustration-shadow" src={paperShadow} alt="" />
    <div className="export-paper-group">
      <span className="export-paper-back" />
      <div className="export-paper-sheet">
        <img className="export-paper-page" src={paper} alt="" />
        <img className="export-paper-fold" src={fold} alt="" />
        <i className="export-paper-line" /><i className="export-paper-line export-paper-line--short" />
        <div className="export-paper-array">{Array.from({ length: 16 }, (_, i) => <span key={i}><i style={{ animationDelay: `${500 + i * 30}ms` }} /></span>)}</div>
      </div>
    </div>
    <div className="export-paper-stamp"><img src={paperDisc} alt="" /><svg className="export-art-check" width="17.225" height="12.275" viewBox="0 0 17.225 12.275"><path pathLength="1" d={checkPath} strokeWidth="2.6" /></svg></div>
    <img className="export-paper-stamp-static" src={paperStamp} alt="" />
    <img className="export-paper-sparks" src={sparks} alt="" />
  </div>
}
