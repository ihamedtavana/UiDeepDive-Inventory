import { Avatar } from './Avatar'
import { Badge } from './Badge'
import logo from '../assets/auth/badge-logo.svg'
import user from '../assets/auth/step-profile.svg'

type Props = {
  identity: { name: string; role?: string; photo?: string }
  badgeId?: string
  hasRole?: boolean
}

export function AuthIdBadge({ identity, badgeId = 'CT-0519', hasRole = true }: Props) {
  return <div className="auth-id-badge">
    <span className="auth-badge-clip" />
    <header><img src={logo} alt="" /><strong>CoreTech</strong><small>Staff ID</small></header>
    <div className="auth-badge-body">
      {identity.photo ? <Avatar src={identity.photo} alt={identity.name} />
        : <span className="auth-avatar-fallback"><img src={user} alt="" /></span>}
      <strong>{identity.name}</strong>
      {hasRole && identity.role && <p>{identity.role}</p>}
    </div>
    <footer><span>{badgeId}</span><Badge>Verified</Badge></footer>
  </div>
}
