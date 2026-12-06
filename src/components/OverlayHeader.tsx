import type { ReactNode } from 'react'
import { Button } from './Button'
import styles from './AddStockPanel.module.css'

export function OverlayHeader({ id, title, description, badge, closeIcon, isBusy, onClose }: { id: string; title: string; description?: string; badge?: ReactNode; closeIcon?: string; isBusy?: boolean; onClose: () => void }) {
  return <header className={styles.header}>
    <div className={styles.heading}><div className="interaction-heading"><h2 id={id} tabIndex={-1}>{title}</h2>{badge}</div>{description && <p className="interaction-overlay-description">{description}</p>}</div>
    <Button isIconOnly size={closeIcon ? 'medium' : 'small'} appearance="ghost" aria-label="Close" disabled={isBusy} onClick={onClose}>
      {closeIcon ? <img src={closeIcon} alt="" /> : <span className={styles.closeGlyph} aria-hidden="true">×</span>}
    </Button>
  </header>
}
