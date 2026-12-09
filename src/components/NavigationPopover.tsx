import { useEffect, useRef, useState, type RefObject } from 'react'
import { Avatar } from './Avatar'
import { Badge } from './Badge'
import { Button } from './Button'
import { useDemoScenario } from './demoScenarios'
import { EmptyState } from './EmptyState'
import { Tab } from './Tab'
import { useAnchoredPopover } from './useAnchoredPopover'
import { demoMessages, demoNotifications, type NavigationPanel } from './navigationData'
import avatar from '../assets/top0_imgAvatar.webp'
import checkIcon from '../assets/empty-illustrations/notifications-checkcircle.svg'
import composeIcon from '../assets/nav-popover-compose.svg'
import settingsIcon from '../assets/nav-popover-notification-settings.svg'
import profileIcon from '../assets/nav-popover-account-profile.svg'
import profileSettingsIcon from '../assets/nav-popover-account-settings.svg'
import helpIcon from '../assets/nav-popover-account-help.svg'
import signOutIcon from '../assets/nav-popover-account-sign-out.svg'
import arrowIcon from '../assets/nav-popover-arrow.svg'
import './InventoryInteractions.css'

const headings = { messages: 'Messages', notifications: 'Notifications', profile: 'Daniel Moore' }
const accountActions = [
  { label: 'Profile', icon: profileIcon },
  { label: 'Settings', icon: profileSettingsIcon },
  { label: 'Help & Support', icon: helpIcon },
]
type Props = { id: string; anchor: RefObject<HTMLButtonElement | null>; panel: NavigationPanel; read: Set<string>; onRead: (ids: string[]) => void; onClose: () => void }

export function NavigationPopover({ id, anchor, panel, read, onRead, onClose }: Props) {
  const [currentFilter, setFilter] = useState('All')
  const [demo] = useDemoScenario(panel === 'messages' ? 'Messages' : 'Notifications', panel === 'profile' ? '' : panel === 'messages' ? 'Empty inbox|No unread messages' : 'No notifications|No unread notifications|No mentions', { isPanel: true, targetId: id })
  const filter = demo === 'No mentions' ? 'Mentions' : demo?.startsWith('No unread') ? 'Unread' : demo ? 'All' : currentFilter
  const heading = useRef<HTMLHeadingElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  useAnchoredPopover(true, anchor, popup, 'end', 'sm')
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  const isMessages = panel === 'messages'
  const rows = isMessages ? demoMessages : demoNotifications
  const unread = demo ? [] : rows.filter(row => row.isUnread && !read.has(row.id))
  const visible = demo ? [] : filter === 'Unread' ? unread : filter === 'Mentions' ? rows.filter(row => 'isMention' in row && row.isMention) : rows
  const filters = [{ label: 'All' }, { label: 'Unread', value: String(unread.length) }]
  if (!isMessages) filters.push({ label: 'Mentions' })

  return <div id={id} ref={popup} className="navigation-popover" popover="manual" data-anchored-popover="" data-panel={panel} role="dialog" aria-labelledby={`${id}-title`}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose() } }}>
    {panel === 'profile' ? <>
      <div className="nav-popover-account">
        <Avatar src={avatar} alt="" />
        <div className="nav-account-details">
          <div className="interaction-split"><h2 id={`${id}-title`} ref={heading} tabIndex={-1}>{headings.profile}</h2><Badge>Admin</Badge></div>
        </div>
      </div>
      <div className="nav-popover-divider" />
      <div className="nav-popover-options" aria-label="Profile menu">
        {accountActions.map(({ label, icon }) => <Button appearance="ghost" leadingIcon={icon} key={label}>{label}</Button>)}
        <div className="nav-popover-divider" />
        <Button appearance="ghost" leadingIcon={signOutIcon}>Sign out</Button>
      </div>
    </> : <>
      <div className="nav-popover-header">
        <div className="interaction-inline">
          <h2 id={`${id}-title`} ref={heading} tabIndex={-1}>{headings[panel]}</h2>
          {unread.length > 0 && <Badge tone="brand">{unread.length} {isMessages ? 'unread' : 'new'}</Badge>}
        </div>
        <div className="interaction-inline">
          <Button appearance="ghost" isIconOnly leadingIcon={checkIcon} aria-label="Mark all as read" disabled={!unread.length} onClick={() => {
            heading.current?.focus({ preventScroll: true })
            onRead(unread.map(row => row.id))
          }} />
          <Button appearance="ghost" isIconOnly aria-label={isMessages ? 'New message' : 'Notification settings'}><img src={isMessages ? composeIcon : settingsIcon} alt="" /></Button>
        </div>
      </div>
      <div className="nav-popover-tabs">
        <Tab label={`Filter ${panel}`} options={filters} selected={filter} onChangeSelection={setFilter} />
      </div>
      <div className="nav-popover-list">
        {visible.length === 0 && <div className="nav-popover-empty">
          <EmptyState size="compact" icon={isMessages ? 'messages' : 'notifications'}
            title={isMessages ? (filter === 'Unread' ? 'No unread messages' : 'No messages yet') : (filter === 'Mentions' ? 'No mentions yet' : 'You’re all caught up')}
            description={isMessages ? 'Messages from your team and suppliers will appear here.' : 'Alerts about stock, shipments and exports will show up here.'}
            actions={<Button>{isMessages ? 'New message' : 'Notification settings'}</Button>} />
        </div>}
        {visible.map((row, index) => {
          const isUnread = row.isUnread && !read.has(row.id)
          return <div key={row.id}>
            {!isMessages && row.group !== visible[index - 1]?.group && <p className="nav-popover-group interaction-muted">{row.group}</p>}
            <div className="nav-popover-entry" data-unread={isUnread || undefined}>
              <Button appearance="ghost" className="nav-popover-row" onClick={() => { if (isUnread) onRead([row.id]) }} aria-label={`${row.title}${isUnread ? ', unread' : ''}`}>
                {'initials' in row
                  ? <span className="nav-initials" data-tone={row.tone} aria-hidden="true">{row.initials}</span>
                  : <span className="nav-popover-icon" data-tone={row.tone}><img src={row.icon} alt="" /></span>}
                <span className="nav-popover-copy">
                  <span className="interaction-split"><strong>{row.title}</strong>{'time' in row && <span className="interaction-muted">{row.time}</span>}</span>
                  {'initials' in row && <span className="interaction-muted">{row.group}</span>}
                  <span className="nav-popover-description">{row.description}</span>
                </span>
                {isUnread && <span className="nav-unread-dot" aria-hidden="true" />}
              </Button>
              {'action' in row && <Button className="nav-popover-row-action">{row.action}</Button>}
            </div>
          </div>
        })}
      </div>
      <div className="nav-popover-footer"><Button appearance="ghost">{isMessages ? 'Open inbox' : 'View all notifications'}<img src={arrowIcon} alt="" /></Button></div>
    </>}
  </div>
}
