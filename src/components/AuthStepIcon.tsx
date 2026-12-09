import key from '../assets/auth/step-key.svg'
import lock from '../assets/auth/step-lock.svg'
import email from '../assets/auth/step-email.svg'
import verifying from '../assets/auth/step-verifying.svg'
import codeError from '../assets/auth/step-code-error.svg'
import expired from '../assets/auth/step-expired.svg'
import userAdd from '../assets/auth/step-user-add.svg'
import profileSearch from '../assets/auth/step-profile-search.svg'
import profile from '../assets/auth/step-profile.svg'
import profileError from '../assets/auth/step-profile-error.svg'
import creating from '../assets/auth/step-creating.svg'
import processing from '../assets/auth/step-processing.svg'
import confirmed from '../assets/auth/step-confirmed.svg'
import error from '../assets/auth/step-error.svg'

const states = {
  Key: { icon: key },
  Lock: { icon: lock },
  Email: { icon: email },
  Verifying: { icon: verifying, tone: 'pending' },
  'Code Error': { icon: codeError, tone: 'error' },
  Expired: { icon: expired, tone: 'warning' },
  'User Add': { icon: userAdd },
  'Profile Search': { icon: profileSearch, tone: 'pending' },
  Profile: { icon: profile },
  'Profile Error': { icon: profileError, tone: 'error' },
  Creating: { icon: creating, tone: 'pending' },
  Processing: { icon: processing, tone: 'pending' },
  Confirmed: { icon: confirmed, tone: 'success' },
  Error: { icon: error, tone: 'error' },
} satisfies Record<string, { icon: string; tone?: string }>

export type AuthStepState = keyof typeof states
export const authStepStates = Object.keys(states) as AuthStepState[]

export function AuthStepIcon({ state }: { state: AuthStepState }) {
  const design = states[state]
  return <div className="auth-step-icon" aria-hidden="true" data-tone={'tone' in design ? design.tone : undefined}>
    <img src={design.icon} alt="" />
  </div>
}
