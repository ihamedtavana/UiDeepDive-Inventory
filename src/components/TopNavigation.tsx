import { Avatar } from './Avatar'
import { Badge } from './Badge'
import { Button } from './Button'
import avatar from '../assets/top0_imgAvatar.webp'
import messages from '../assets/iconMessage.svg'
import notifications from '../assets/iconBell.svg'
import settings from '../assets/iconTopSettings.svg'
import menuIcon from '../assets/imgLayoutRight.svg'
import addIcon from '../assets/top0_imgLeadingIcon.svg'

export function TopNavigation({ warehouse = 'New York Central', shelf, page, onOpenMenu }: { page?: string; onOpenMenu?: () => void; warehouse?: string; shelf?: string }) {
  const movement = <Button hierarchy="primary" size={onOpenMenu ? 'medium' : 'small'} leadingIcon={addIcon}>New Movement</Button>
  return <><header className="top-navigation">
    {onOpenMenu && <Button isIconOnly appearance="ghost" size="medium" className="navigation-menu-button" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="navigation-drawer" onClick={onOpenMenu}><img className="icon" src={menuIcon} alt="" /></Button>}
    <nav className="breadcrumbs" aria-label="Breadcrumb"><span>{warehouse}</span><span aria-hidden="true">/</span>{shelf ? <>{!onOpenMenu && <><span>Warehouse</span><span aria-hidden="true">/</span></>}<Badge>Shelf {shelf}</Badge></> : <Badge>{page ?? 'Inventory'}</Badge>}</nav>
    <div className="top-actions">
      {!onOpenMenu && <>{movement}<span className="vertical-divider" /></>}
      <div className="top-icons">
        <Button size={onOpenMenu ? 'medium' : 'small'} isIconOnly hasBadge aria-label="Messages"><img className="icon" src={messages} alt="" /></Button>
        <Button size={onOpenMenu ? 'medium' : 'small'} isIconOnly hasBadge aria-label="Notifications"><img className="icon" src={notifications} alt="" /></Button>
        {!onOpenMenu && <Button isIconOnly aria-label="Settings"><img className="icon" src={settings} alt="" /></Button>}
        <Avatar src={avatar} alt="Account avatar" />
      </div>
    </div>
  </header>{onOpenMenu && !page && <div className="movement-bottom-bar">{movement}</div>}</>
}
