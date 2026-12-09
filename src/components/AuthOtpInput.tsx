import { useId, useRef, useState } from 'react'

export type AuthOtpState = 'Empty' | 'Focused' | 'Typing' | 'Filled' | 'Error' | 'Blocked' | 'Verifying'

type Props = {
  value: string
  state?: AuthOtpState
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  error?: string
  isDisabled?: boolean
  isBlocked?: boolean
}

export function AuthOtpInput({ value, state, onChange, onComplete, error, isDisabled, isBlocked }: Props) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [caret, setCaret] = useState(value.length)
  const [hasFocus, setHasFocus] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)
  const hasError = Boolean(error || state === 'Error')
  const isLocked = Boolean(isDisabled || isBlocked || state === 'Blocked' || state === 'Verifying')
  const hasSampleCaret = !hasInteracted && (state === 'Focused' || state === 'Typing' || state === 'Error')
  const activeCell = Math.min(hasFocus ? caret : hasSampleCaret ? value.length : -1, 5)
  const helper = error ?? (hasError ? 'That code isn’t right.' : isBlocked || state === 'Blocked'
    ? 'Send a new code to continue.' : 'Enter the 6-digit code. You can paste it.')

  function update(raw: string, selection: number) {
    const digits = raw.replace(/\D/g, '').slice(0, 6)
    const position = Math.min(raw.slice(0, selection).replace(/\D/g, '').length, digits.length)
    setCaret(position)
    onChange(digits)
    if (digits.length === 6 && digits !== value) onComplete?.(digits)
    if (raw !== digits) requestAnimationFrame(() => inputRef.current?.setSelectionRange(position, position))
  }

  return <div className="auth-otp" data-state={state} data-error={hasError || undefined}>
    <label htmlFor={id}>Verification code</label>
    <div className="auth-otp-control">
      <div className="auth-otp-boxes" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => <span key={index}
          className={[value[index] && 'is-filled', activeCell === index && 'is-current'].filter(Boolean).join(' ')}>
          {value[index] ? <b>{value[index]}</b> : activeCell === index && <i />}
        </span>)}
      </div>
      <input ref={inputRef} id={id} type="text" inputMode="numeric" autoComplete="one-time-code"
        value={value} disabled={isLocked} aria-invalid={hasError} aria-describedby={`${id}-hint`}
        onChange={event => update(event.target.value, event.target.selectionStart ?? event.target.value.length)}
        onPaste={event => {
          event.preventDefault()
          const text = event.clipboardData.getData('text')
          update(text, text.length)
        }}
        onFocus={event => {
          setHasFocus(true)
          setHasInteracted(true)
          setCaret(event.currentTarget.selectionStart ?? value.length)
        }}
        onBlur={() => setHasFocus(false)}
        onSelect={event => setCaret(event.currentTarget.selectionStart ?? value.length)}
        onKeyDown={event => {
          if (value.length < 6 || !/^\d$/.test(event.key) || event.altKey || event.ctrlKey || event.metaKey) return
          const field = event.currentTarget
          const start = field.selectionStart ?? value.length
          if (start !== field.selectionEnd || start >= value.length) return
          event.preventDefault()
          update(value.slice(0, start) + event.key + value.slice(start + 1), start + 1)
          requestAnimationFrame(() => field.setSelectionRange(start + 1, start + 1))
        }} />
    </div>
    <small id={`${id}-hint`} aria-live="polite">{helper}</small>
  </div>
}
