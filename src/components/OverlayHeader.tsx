import type { ReactNode, Ref } from 'react'
import { Button } from './Button'
import { DemoControls } from './DemoControls'
import styles from './AddStockPanel.module.css'

type OverlayHeaderProps = {
  id: string
  title: string
  titleRef?: Ref<HTMLHeadingElement>
  leading?: ReactNode
  badge?: ReactNode
  closeIcon?: string
  closeLabel?: string
  isBusy?: boolean
  onClose: () => void
}

export function OverlayHeader({ id, title, titleRef, leading, badge, closeIcon, closeLabel = 'Close', isBusy, onClose }: OverlayHeaderProps) {
  return <header className={styles.header}>
    <div className={styles.heading}>
      {leading}
      <div className="interaction-heading"><h2 id={id} ref={titleRef} tabIndex={-1}>{title}</h2>{badge}</div>
    </div>
    <DemoControls />
    <Button isIconOnly size={closeIcon ? 'medium' : 'small'} appearance="ghost" aria-label={closeLabel} disabled={isBusy} onClick={onClose}>
      {closeIcon ? <img src={closeIcon} alt="" /> : <span className={styles.closeGlyph} aria-hidden="true">×</span>}
    </Button>
  </header>
}
