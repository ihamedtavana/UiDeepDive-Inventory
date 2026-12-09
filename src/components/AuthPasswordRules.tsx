import met from '../assets/auth/rule-met.svg'
import unmet from '../assets/auth/rule-unmet.svg'

export function AuthPasswordRules({ value }: { value: string }) {
  const rules = [
    { label: 'At least 8 characters', isMet: value.length >= 8 },
    { label: 'Upper- and lower-case letters', isMet: /[a-z]/.test(value) && /[A-Z]/.test(value) },
    { label: 'At least one number', isMet: /\d/.test(value) },
  ]

  return <ul className="auth-password-rules" aria-label="Password requirements" aria-live="polite">
    {rules.map(({ label, isMet }) => <li key={label} className={isMet ? 'is-met' : undefined}>
      <img src={isMet ? met : unmet} alt="" />
      {label}<span className="auth-sr-only">{isMet ? ' — met' : ' — not met'}</span>
    </li>)}
  </ul>
}
