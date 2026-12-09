import { isDemoControl } from './demoInteraction'
import { useEffect, useRef, useState } from 'react'

export function usePopover() {
  const [isOpen, setIsOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!isDemoControl(event.target) && event.target instanceof Node && !root.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [isOpen])

  function close() {
    setIsOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  return { isOpen, setIsOpen, close, root, trigger }
}
