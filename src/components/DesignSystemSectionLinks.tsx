import { useEffect, useRef, useState } from 'react'
import { Tab } from './Tab'
import { TabButton } from './TabButton'

type Props = { sections: readonly (readonly [label: string, id: string])[]; label: string }

function revealSectionLink(scroller: HTMLElement, link: HTMLElement) {
  const viewport = scroller.getBoundingClientRect()
  const bounds = link.getBoundingClientRect()
  const fadeWidth = scroller.dataset.hasMore === 'true'
    ? parseFloat(getComputedStyle(scroller).getPropertyValue('--semantic-spacing-gap-2xl')) || 0
    : 0
  const rightEdge = viewport.right - fadeWidth
  if (bounds.left < viewport.left) scroller.scrollLeft += bounds.left - viewport.left
  else if (bounds.right > rightEdge) scroller.scrollLeft += bounds.right - rightEdge
}

export function DesignSystemSectionLinks({ sections, label }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const getHash = () => window.location.hash.slice(1)
  const [activeSection, setActiveSection] = useState(getHash)

  useEffect(() => {
    const targets = sections.flatMap(([, id]) => {
      const element = document.getElementById(id)
      return element ? [element] : []
    })
    const reverseTargets = [...targets].reverse()
    let observer: IntersectionObserver | undefined
    function observe() {
      observer?.disconnect()
      const topbar = document.querySelector<HTMLElement>('.docs-topbar')
      const offset = topbar && getComputedStyle(topbar).position === 'sticky' ? topbar.offsetHeight : 0
      const marker = offset + Math.round(window.innerHeight * .18)
      const bottom = Math.max(0, window.innerHeight - marker - 1)
      const updatePosition = () => {
        const current = reverseTargets.find(target => target.getBoundingClientRect().top <= marker)
        setActiveSection(current?.id ?? sections[0][1])
      }
      observer = new IntersectionObserver(updatePosition, { rootMargin: `-${marker}px 0px -${bottom}px 0px` })
      targets.forEach(target => observer?.observe(target))
    }
    function syncHash() {
      const id = getHash()
      if (targets.some(target => target.id === id)) setActiveSection(id)
    }
    if (getHash()) document.getElementById(getHash())?.scrollIntoView({ behavior: 'instant' })
    observe()
    window.addEventListener('resize', observe)
    window.addEventListener('hashchange', syncHash)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', observe)
      window.removeEventListener('hashchange', syncHash)
    }
  }, [sections])

  useEffect(() => {
    const element = scroller.current
    if (!element) return
    function updateFade() {
      if (element) element.dataset.hasMore = String(element.scrollWidth - element.scrollLeft - element.clientWidth > 1)
    }
    const resize = new ResizeObserver(updateFade)
    resize.observe(element)
    if (element.firstElementChild) resize.observe(element.firstElementChild)
    element.addEventListener('scroll', updateFade, { passive: true })
    updateFade()
    return () => { resize.disconnect(); element.removeEventListener('scroll', updateFade) }
  }, [])

  useEffect(() => {
    const element = scroller.current
    const activeLink = element?.querySelector<HTMLElement>('[aria-current="location"]')
    if (element && activeLink) revealSectionLink(element, activeLink)
  }, [activeSection])

  return <nav className="docs-section-links" aria-label={label}>
    <div className="docs-tabs-scroller" ref={scroller} onFocus={event => {
      if (event.target instanceof HTMLAnchorElement && event.target.matches(':focus-visible')) {
        revealSectionLink(event.currentTarget, event.target)
      }
    }}>
      <div className="date-controls">
        <Tab label={label}>
          {sections.map(([title, id], index) => <TabButton key={id} href={`#${id}`}
            isSelected={activeSection === id || (!activeSection && index === 0)}>{title}</TabButton>)}
        </Tab>
      </div>
    </div>
  </nav>
}
