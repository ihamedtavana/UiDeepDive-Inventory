import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from './Button'
import { isDemoControl } from './demoInteraction'
import { usePopover } from './usePopover'
import './Dropdown.css'

export type ProductAction = 'edit' | 'stock' | 'move' | 'toggle' | 'delete'

export function ProductActions({ name, isActive, onAction }: { name: string; isActive: boolean; onAction: (action: ProductAction) => void }) {
  const { isOpen, setIsOpen, close, root, trigger } = usePopover()
  const menu = useRef<HTMLDivElement>(null)
  const id = useId()
  const [anchor, setAnchor] = useState({ top: 0, right: 0, isAbove: false })
  const actions: [ProductAction, string][] = [['edit', 'Edit product'], ['stock', 'Add stock'], ['move', 'Move bin'], ['toggle', isActive ? 'Deactivate' : 'Reactivate'], ['delete', 'Delete product']]

  useLayoutEffect(() => {
    if (!isOpen) return
    const position = () => {
      const bounds = trigger.current?.getBoundingClientRect()
      if (!bounds) return
      const menuHeight = menu.current?.offsetHeight ?? 0
      const isAbove = window.innerHeight - bounds.bottom < menuHeight && bounds.top > menuHeight
      setAnchor({ top: isAbove ? bounds.top : bounds.bottom, right: window.innerWidth - bounds.right, isAbove })
    }
    position()
    menu.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
    window.addEventListener('scroll', position, true)
    window.addEventListener('resize', position)
    return () => { window.removeEventListener('scroll', position, true); window.removeEventListener('resize', position) }
  }, [isOpen, trigger])

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    const buttons = Array.from(menu.current?.querySelectorAll('button') ?? [])
    const current = buttons.indexOf(event.target as HTMLButtonElement)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
    buttons[next]?.focus({ preventScroll: true })
  }

  return <div ref={root} onBlur={event => { if (!isDemoControl(event.relatedTarget) && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false) }}>
    <Button isIconOnly ref={trigger} className="more-button" aria-label={`Manage stock for ${name}`} aria-haspopup="menu" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined}
      onClick={() => { if (isOpen) close(); else setIsOpen(true) }}><span aria-hidden="true">···</span></Button>
    {isOpen && <div className="product-action-menu" role="menu" id={id} ref={menu} aria-label={`Actions for ${name}`} style={{ top: anchor.top, right: anchor.right }} data-above={anchor.isAbove || undefined} onKeyDown={keyDown}>
      {actions.map(([action, label]) => <Button appearance="ghost" tone={action === 'delete' ? 'destructive' : 'default'} key={action} role="menuitem" tabIndex={-1} onClick={() => { close(); onAction(action) }}>{label}</Button>)}
    </div>}
  </div>
}
