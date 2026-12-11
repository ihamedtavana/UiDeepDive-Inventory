import { useId, type MouseEvent } from 'react'
import { Badge } from './Badge'
import { useDemoScenario } from './demoScenarios'

type BreadcrumbProps = {
  location: string
  locationHref?: string
  middlePage?: string
  middleHref?: string
  page: string
  label?: string
  onNavigate?: (path: string) => void
}

export function Breadcrumb({ location, locationHref, middlePage, middleHref, page, label = 'Breadcrumb', onNavigate }: BreadcrumbProps) {
  const id = useId()
  const [preview] = useDemoScenario('Breadcrumb', locationHref ? 'Hover|Focus' : '', { targetId: id })

  function followLink(event: MouseEvent<HTMLAnchorElement>) {
    if (!onNavigate || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    onNavigate(event.currentTarget.pathname)
  }

  return <nav id={id} className="breadcrumbs" aria-label={label}>
    {locationHref ? <a href={locationHref} onClick={followLink} data-breadcrumb-preview={preview}>{location}</a> : <span>{location}</span>}
    <span aria-hidden="true">/</span>
    {middlePage && <>
      {middleHref ? <a href={middleHref} onClick={followLink}>{middlePage}</a> : <span>{middlePage}</span>}
      <span aria-hidden="true">/</span>
    </>}
    <Badge><span aria-current="page">{page}</span></Badge>
  </nav>
}
