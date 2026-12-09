import { useRef, useState } from 'react'
import { AuthIdBadge } from './AuthIdBadge'
import { AuthOtpInput, type AuthOtpState } from './AuthOtpInput'
import { AuthPasswordRules } from './AuthPasswordRules'
import { AuthProfilePhoto } from './AuthProfilePhoto'
import { AuthStepIcon, authStepStates, type AuthStepState } from './AuthStepIcon'
import { AuthVerifiedDetails } from './AuthVerifiedDetails'
import { Button } from './Button'
import { InputField } from './InputField'
import photoAsset from '../assets/top0_imgAvatar.png'
import './AuthComponents.css'

const initialCodes: Partial<Record<AuthOtpState, string>> = { Filled: '246810', Typing: '246' }
const visibleOtpStates = ['Empty', 'Typing', 'Error', 'Blocked'] as const
const role = 'Warehouse Manager'

export function AuthDocumentationPreview({ variant }: { variant: 'overview' | 'states' }) {
  const [codes, setCodes] = useState(initialCodes)
  const [photo, setPhoto] = useState<string | undefined>(photoAsset)
  const [email, setEmail] = useState('new@coretech.demo')
  const [draftEmail, setDraftEmail] = useState<string>()
  const changeTrigger = useRef<HTMLElement | null>(null)

  function renderStep(state: AuthStepState, label: string = state) {
    return <figure key={state} className="auth-docs-preview-step">
      <AuthStepIcon state={state} />
      <figcaption>{label}</figcaption>
    </figure>
  }

  function renderOtp(state: AuthOtpState, label: string) {
    const value = codes[state] ?? ''
    return <figure key={state} className="auth-docs-preview-control">
      <AuthOtpInput value={value} state={state === 'Error' && value ? undefined : state}
        onChange={code => setCodes(current => ({ ...current, [state]: code }))} />
      <figcaption>{label}</figcaption>
    </figure>
  }

  function closeEmailEditor() {
    setDraftEmail(undefined)
    changeTrigger.current?.focus()
  }

  return variant === 'states' ? <div className="auth-docs-preview" role="group" aria-label="Auth state previews">
    {authStepStates.map(state => renderStep(state))}
    {visibleOtpStates.map(state => renderOtp(state, `OTP · ${state}`))}
  </div> : <div className="auth-docs-preview" role="group" aria-label="Auth component previews">
    {renderStep('Email', 'Step Icon · Email')}
    {renderStep('Verifying', 'Step Icon · Verifying')}
    {renderStep('Confirmed', 'Step Icon · Confirmed')}
    {renderOtp('Filled', 'OTP Input · Filled')}
    <figure className="auth-docs-preview-control">
      <AuthPasswordRules value="password" />
      <figcaption>Password Rules · Partial</figcaption>
    </figure>
    <figure className="auth-docs-preview-control">
      <AuthProfilePhoto photo={photo} onChange={setPhoto} />
      <figcaption>Profile Photo · Directory</figcaption>
    </figure>
    <figure className="auth-docs-preview-control">
      <AuthVerifiedDetails email={email} role={role} onChange={() => {
        changeTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
        setDraftEmail(email)
      }} />
      {draftEmail !== undefined && <form className="auth-docs-email-editor"
        onKeyDown={event => { if (event.key === 'Escape') closeEmailEditor() }}
        onSubmit={event => {
          event.preventDefault()
          setEmail(draftEmail.trim())
          closeEmailEditor()
        }}>
        <InputField label="Preview email" type="email" autoComplete="off" autoFocus required
          value={draftEmail} onChange={event => setDraftEmail(event.target.value)} />
        <div><Button hierarchy="primary" type="submit">Save</Button>
          <Button appearance="ghost" onClick={closeEmailEditor}>Cancel</Button></div>
      </form>}
      <figcaption>Verified Details</figcaption>
    </figure>
    <figure className="auth-docs-preview-badge">
      <AuthIdBadge badgeId="CT-0412" identity={{ name: 'Dave Miller', role, photo: photoAsset }} />
      <figcaption>ID Badge</figcaption>
    </figure>
  </div>
}
