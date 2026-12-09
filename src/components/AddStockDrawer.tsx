import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import styles from './AddStockPanel.module.css'
import { DemoLayerContext } from './demoScenarios'
import { isDemoControl } from './demoInteraction'

export function AddStockDrawer({ titleId, isBusy, children, onClose, variant = 'drawer', width = 'default', className = '', resizeKey }: { titleId: string; isBusy: boolean; children: (close: () => void) => ReactNode; onClose: () => void; variant?: 'drawer' | 'modal'; width?: 'compact' | 'default' | 'wide'; className?: string; resizeKey?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const settledHeight = useRef<number | undefined>(undefined)
  const resizeAnimation = useRef<Animation | undefined>(undefined)
  const startedOnBackdrop = useRef(false)
  const closeTimer = useRef<number | undefined>(undefined)
  const [isClosing, setIsClosing] = useState(false)

  useLayoutEffect(() => {
    const element = dialog.current
    const opener = document.activeElement
    element?.showModal()
    return () => {
      window.clearTimeout(closeTimer.current)
      if (element?.open) element.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  const hasAnimatedResize = resizeKey !== undefined
  useLayoutEffect(() => {
    const element = dialog.current
    if (!hasAnimatedResize || !element || typeof element.animate !== 'function') return

    const observer = new ResizeObserver(() => {
      if (!resizeAnimation.current && element.open) settledHeight.current = element.getBoundingClientRect().height
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      resizeAnimation.current?.cancel()
      resizeAnimation.current = undefined
      settledHeight.current = undefined
      delete element.dataset.resizing
    }
  }, [hasAnimatedResize])

  useLayoutEffect(() => {
    const element = dialog.current
    if (resizeKey === undefined || !element || typeof element.animate !== 'function') return

    const previous = resizeAnimation.current
    const from = previous ? element.getBoundingClientRect().height : settledHeight.current
    previous?.cancel()
    resizeAnimation.current = undefined
    delete element.dataset.resizing
    // Measure the new intrinsic height before animating the dialog itself.
    const to = element.getBoundingClientRect().height
    settledHeight.current = to
    if (!from || Math.abs(from - to) < 1 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    element.dataset.resizing = ''
    const animation = element.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: 300,
      easing: 'cubic-bezier(.4,0,.2,1)',
    })
    resizeAnimation.current = animation
    animation.onfinish = () => {
      if (resizeAnimation.current !== animation) return
      resizeAnimation.current = undefined
      delete element.dataset.resizing
      settledHeight.current = element.getBoundingClientRect().height
    }
  }, [resizeKey])

  const close = () => {
    if (isBusy || isClosing) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { onClose(); return }
    setIsClosing(true)
    closeTimer.current = window.setTimeout(onClose, 240)
  }

  return <dialog id={`${titleId}-demo-target`} ref={dialog} className={`${styles.panel} ${className}`} data-stock-panel="" data-variant={variant} data-width={width} aria-modal="true" data-closing={isClosing || undefined} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); close() }}
    onPointerDown={event => { if (!isDemoControl(event.target)) startedOnBackdrop.current = event.target === event.currentTarget }}
    onClick={event => { if (startedOnBackdrop.current && event.target === event.currentTarget) close() }}>
    <DemoLayerContext.Provider value={titleId}>
      <div inert={isClosing} className={styles.layout}>{children(close)}</div>
    </DemoLayerContext.Provider>
  </dialog>
}
