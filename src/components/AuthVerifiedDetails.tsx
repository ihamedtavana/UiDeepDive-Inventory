import { Badge } from './Badge'
import { Button } from './Button'
import mail from '../assets/auth/verified-email.svg'
import shield from '../assets/auth/verified-role.svg'

type Props = {
  email: string
  role?: string
  hasRole?: boolean
  onChange: () => void
}

export function AuthVerifiedDetails({ email, role, hasRole = true, onChange }: Props) {
  return <div className="auth-verified">
    <div>
      <img src={mail} alt="" />
      <span className="auth-verified-value"><small>Email</small>{email}</span>
      <Badge tone="success">Verified</Badge>
      <Button appearance="ghost" aria-label="Change email" onClick={onChange}>Change</Button>
    </div>
    {hasRole && role && <div>
      <img src={shield} alt="" />
      <span className="auth-verified-value"><small>Role · set by your admin</small>{role}</span>
    </div>}
  </div>
}
