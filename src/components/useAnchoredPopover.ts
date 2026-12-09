import { useLayoutEffect, type RefObject } from 'react'
import './Dropdown.css'

export function useAnchoredPopover(
  isOpen: boolean,
  trigger: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  alignment: 'start' | 'end' = 'start',
  gapSize: 'xs' | 'sm' | 'md' | 'lg' = 'xs',
  isBesideDialog = false,
  layer?: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const anchor = trigger.current
    const popup = panel.current
    if (!isOpen || !anchor || !popup) return

    const topLayer = layer?.current ?? popup
    topLayer.showPopover?.()
    const dialog = isBesideDialog ? anchor.closest('dialog') : null
    let frame = 0

    const position = () => {
      const bounds = anchor.getBoundingClientRect()
      const viewport = document.documentElement
      const styles = getComputedStyle(anchor)
      const gutter = Number.parseFloat(styles.getPropertyValue('--semantic-spacing-layout-page-gutter')) || 0
      const gap = Number.parseFloat(styles.getPropertyValue(`--semantic-spacing-gap-${gapSize}`)) || 0
      const availableWidth = Math.max(0, viewport.clientWidth - gutter * 2)
      popup.style.setProperty('--popover-anchor-width', `${bounds.width}px`)
      popup.style.setProperty('--popover-available-width', `${availableWidth}px`)
      popup.style.removeProperty('--popover-available-height')

      const width = popup.offsetWidth
      const dialogBounds = dialog?.getBoundingClientRect()
      if (dialogBounds) {
        const leftRoom = dialogBounds.left - gap - gutter
        const rightRoom = viewport.clientWidth - dialogBounds.right - gap - gutter
        if (width <= Math.max(leftRoom, rightRoom)) {
          const left = leftRoom >= rightRoom ? dialogBounds.left - width - gap : dialogBounds.right + gap
          const top = Math.max(gutter, Math.min(bounds.top, viewport.clientHeight - popup.offsetHeight - gutter))
          popup.style.left = `${left}px`
          popup.style.top = `${top}px`
          popup.style.bottom = 'auto'
          popup.style.setProperty('--popover-available-height', `${Math.max(0, viewport.clientHeight - top - gutter)}px`)
          return
        }
      }
      const below = viewport.clientHeight - bounds.bottom - gap - gutter
      const above = bounds.top - gap - gutter
      const isAbove = popup.offsetHeight > below && above > below
      const anchorEdge = alignment === 'end' ? bounds.right - width : bounds.left
      popup.style.left = `${Math.max(gutter, Math.min(anchorEdge, viewport.clientWidth - width - gutter))}px`
      popup.style.top = isAbove ? 'auto' : `${bounds.bottom + gap}px`
      popup.style.bottom = isAbove ? `${viewport.clientHeight - bounds.top + gap}px` : 'auto'
      popup.style.setProperty('--popover-available-height', `${Math.max(0, isAbove ? above : below)}px`)
    }

    const schedulePosition = (event?: Event) => {
      if (event?.target instanceof Node && popup.contains(event.target)) return
      if (frame) return
      frame = requestAnimationFrame(() => { frame = 0; position() })
    }
    const onAnchorAnimationEnd = (event: Event) => {
      if (event.target instanceof Element && event.target.contains(anchor)) schedulePosition()
    }

    position()
    window.addEventListener('resize', schedulePosition)
    window.addEventListener('scroll', schedulePosition, true)
    document.addEventListener('animationend', onAnchorAnimationEnd, true)
    document.addEventListener('transitionend', onAnchorAnimationEnd, true)
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedulePosition()) : undefined
    observer?.observe(anchor)
    observer?.observe(popup)
    if (dialog) observer?.observe(dialog)

    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', schedulePosition)
      window.removeEventListener('scroll', schedulePosition, true)
      document.removeEventListener('animationend', onAnchorAnimationEnd, true)
      document.removeEventListener('transitionend', onAnchorAnimationEnd, true)
      if (topLayer.hidePopover && topLayer.matches(':popover-open')) topLayer.hidePopover()
    }
  }, [alignment, gapSize, isBesideDialog, isOpen, layer, panel, trigger])
}

export function scrollPopoverItemIntoView(item: HTMLElement, scroller: HTMLElement) {
  const itemBounds = item.getBoundingClientRect()
  const scrollBounds = scroller.getBoundingClientRect()
  if (itemBounds.bottom > scrollBounds.bottom) scroller.scrollTop += itemBounds.bottom - scrollBounds.bottom
  else if (itemBounds.top < scrollBounds.top) scroller.scrollTop += itemBounds.top - scrollBounds.top
}
