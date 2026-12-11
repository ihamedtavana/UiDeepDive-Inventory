import { isDemoControl } from './demoInteraction'
import { Avatar } from './Avatar'
import { Breadcrumb } from './Breadcrumb'
import { Button } from './Button'
import { useEffect, useId, useRef, useState } from 'react'
import { NavigationPopover } from './NavigationPopover'
import { demoMessages, demoNotifications, markNavigationRead, readNavigationReadState, type NavigationPanel } from './navigationData'
import avatar from '../assets/top0_imgAvatar.webp'
import messages from '../assets/iconMessage.svg'
import notifications from '../assets/iconBell.svg'
import settings from '../assets/iconTopSettings.svg'
import menuIcon from '../assets/imgLayoutRight.svg'
import addIcon from '../assets/top0_imgLeadingIcon.svg'

type DashboardNavigationProps = {
  page?: string
  onOpenMenu?: () => void
  onNewMovement?: () => void
  warehouse?: string
  shelf?: string
  breadcrumbNavigation?: { switchHref: string; dashboardHref: string; onNavigate: (path: string) => void }
  variant?: 'dashboard'
}
type TopNavigationProps = DashboardNavigationProps | { variant: 'design-system'; section: string; page: string }

export function TopNavigation(props: TopNavigationProps) {
  if (props.variant === 'design-system') {
    return <header className="top-navigation top-navigation--docs">
      <Breadcrumb location={props.section} page={props.page} />
    </header>
  }
  return <DashboardNavigation {...props} />
}

function DashboardNavigation({ warehouse = 'New York Central', shelf, page, onOpenMenu, onNewMovement, breadcrumbNavigation }: DashboardNavigationProps) {
  const [panel, setPanel] = useState<NavigationPanel>()
  const [read, setRead] = useState(readNavigationReadState)
  const controls = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    const dismiss = (event: PointerEvent) => { if (!isDemoControl(event.target) && event.target instanceof Node && !controls.current?.contains(event.target)) setPanel(undefined) }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])

  function toggle(next: NavigationPanel, element: HTMLButtonElement) {
    opener.current = element
    setPanel(current => current === next ? undefined : next)
  }
  const movement = <Button hierarchy="primary" size={onOpenMenu ? 'medium' : 'small'} leadingIcon={addIcon} onClick={onNewMovement}>New Movement</Button>
  const currentPage = shelf ? `Shelf ${shelf}` : page ?? 'Inventory'
  return <><header className="top-navigation">
    {onOpenMenu && <Button isIconOnly appearance="ghost" size="medium" className="navigation-menu-button" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="navigation-drawer" onClick={onOpenMenu}><img className="icon" src={menuIcon} alt="" /></Button>}
    <Breadcrumb key={`${warehouse}/${currentPage}`} location={warehouse} page={currentPage}
      locationHref={breadcrumbNavigation?.switchHref} middlePage={shelf && !onOpenMenu ? 'Warehouse' : undefined}
      middleHref={breadcrumbNavigation?.dashboardHref} onNavigate={breadcrumbNavigation?.onNavigate} />
    <div className="top-actions">
      {!onOpenMenu && <>{movement}<span className="vertical-divider" /></>}
      <div className="top-icons" ref={controls} onBlur={event => { if (!isDemoControl(event.relatedTarget) && !event.currentTarget.contains(event.relatedTarget)) setPanel(undefined) }}>
        <Button size={onOpenMenu ? 'medium' : 'small'} isIconOnly hasBadge={demoMessages.some(item => item.isUnread && !read.has(item.id))} aria-label="Messages" aria-expanded={!onOpenMenu && panel === 'messages'} aria-controls={panel === 'messages' ? id : undefined} onClick={onOpenMenu ? undefined : event => toggle('messages', event.currentTarget)}><img className="icon" src={messages} alt="" /></Button>
        <Button size={onOpenMenu ? 'medium' : 'small'} isIconOnly hasBadge={demoNotifications.some(item => item.isUnread && !read.has(item.id))} aria-label="Notifications" aria-expanded={!onOpenMenu && panel === 'notifications'} aria-controls={panel === 'notifications' ? id : undefined} onClick={onOpenMenu ? undefined : event => toggle('notifications', event.currentTarget)}><img className="icon" src={notifications} alt="" /></Button>
        {!onOpenMenu && <Button isIconOnly aria-label="Settings"><img className="icon" src={settings} alt="" /></Button>}
        {onOpenMenu ? <Avatar src={avatar} alt="Account avatar" /> : <Button isIconOnly appearance="ghost" className="navigation-avatar" aria-label="Account" aria-expanded={panel === 'profile'} aria-controls={panel === 'profile' ? id : undefined} onClick={event => toggle('profile', event.currentTarget)}><Avatar src={avatar} alt="" /></Button>}
        {!onOpenMenu && panel && <NavigationPopover key={panel} id={id} anchor={opener} panel={panel} read={read} onRead={ids => setRead(markNavigationRead(ids, read))} onClose={() => { setPanel(undefined); opener.current?.focus({ preventScroll: true }) }} />}
      </div>
    </div>
  </header>{onOpenMenu && !page && <div className="movement-bottom-bar">{movement}</div>}</>
}
