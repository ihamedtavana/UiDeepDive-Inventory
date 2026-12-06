import type { CSSProperties } from 'react'
import ringFace from '../assets/export-download-face1.svg'
import ringShadow from '../assets/export-download-shadow2.svg'
import ringTrack from '../assets/export-download-track.svg'
import ringProgress from '../assets/export-download-progress.svg?raw'
import ringDisc from '../assets/export-download-disc1.svg'
import ringCheck from '../assets/export-download-check1.svg?raw'
import ringStatic from '../assets/export-download-styleringmotionstatic.svg'
import confettiDot from '../assets/export-download-bit2.svg'
import confettiSecondDot from '../assets/export-download-bit4.svg'
import './ExportIllustration.css'

const progressPath = ringProgress.match(/\sd="([^"]+)"/)?.[1]
const checkPath = ringCheck.match(/\sd="([^"]+)"/)?.[1]
const confetti = [[42, 37, 32], [181, 35, 0], [186, 113, -25], [39, 121, 0], [30, 77, -55], [194, 73, 52]]

export function SuccessCheckIllustration() {
  return <div className="export-illustration" data-variant="downloaded" aria-hidden="true">
    <img className="export-ring-static" src={ringStatic} alt="" />
    <div className="export-ring-animation">
      <img className="export-illustration-shadow" src={ringShadow} alt="" />
      <div className="export-ring-group"><img className="export-ring-face" src={ringFace} alt="" /><img className="export-ring-track" src={ringTrack} alt="" />
        <svg className="export-ring-progress" width="95.0211" height="95" viewBox="0 0 95.0211 95"><path pathLength="1" d={progressPath} strokeWidth="7" /></svg>
        <div className="export-ring-pulse" />
      </div>
      <div className="export-ring-stamp"><img src={ringDisc} alt="" /><svg className="export-art-check" width="24.525" height="17.375" viewBox="0 0 24.525 17.375"><path pathLength="1" d={checkPath} strokeWidth="3.4" /></svg></div>
      {confetti.map(([left, top, angle], i) => <span className="export-ring-bit" key={left} style={{ left, top, '--bit-turn': `${angle}deg`, animationDelay: `${1230 + i * 44}ms` } as CSSProperties}>
        {[1, 3].includes(i) ? <img src={i === 1 ? confettiDot : confettiSecondDot} alt="" /> : <i />}
      </span>)}
    </div>
  </div>
}
