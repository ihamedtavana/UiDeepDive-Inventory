import { useEffect, useRef, useState } from 'react'
import { Avatar } from './Avatar'
import { Button } from './Button'
import { StockCallout } from './StockCallout'
import user from '../assets/auth/step-profile.svg'
import upload from '../assets/auth/photo-upload.svg'
import remove from '../assets/auth/photo-remove.svg'

type Props = {
  photo?: string
  source?: 'Directory' | 'Empty' | 'Uploading'
  onChange: (photo?: string) => void
}

export function AuthProfilePhoto({ photo, source, onChange }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  const uploadButton = useRef<HTMLButtonElement>(null)
  const pending = useRef<AbortController | null>(null)
  const [error, setError] = useState('')
  const [isReading, setIsReading] = useState(false)
  const isUploading = isReading || source === 'Uploading'
  const shownPhoto = source === 'Empty' ? undefined : photo
  useEffect(() => () => pending.current?.abort(), [])

  function readPhoto(file: File) {
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Choose a PNG or JPG image up to 5 MB.')
      return
    }

    pending.current?.abort()
    const request = new AbortController()
    pending.current = request
    const reader = new FileReader()
    const image = new Image()
    const showReadError = () => {
      if (request.signal.aborted) return
      pending.current = null
      setError('We couldn’t read this image. Try another photo.')
      setIsReading(false)
    }
    request.signal.addEventListener('abort', () => reader.abort(), { once: true })
    reader.onload = () => { if (!request.signal.aborted && typeof reader.result === 'string') image.src = reader.result }
    reader.onerror = showReadError
    image.onerror = showReadError
    image.onload = () => {
      if (request.signal.aborted) return
      pending.current = null
      onChange(image.src)
      setIsReading(false)
    }
    setError('')
    setIsReading(true)
    reader.readAsDataURL(file)
  }

  function clearPhoto() {
    pending.current?.abort()
    pending.current = null
    onChange(undefined)
    setIsReading(false)
    setError('')
    requestAnimationFrame(() => uploadButton.current?.focus())
  }

  return <>
    <div className="auth-profile-photo">
      {shownPhoto ? <Avatar src={shownPhoto} alt="Profile photo" />
        : <span className="auth-avatar-fallback"><img src={user} alt="" /></span>}
      <div>
        <strong>Profile photo</strong>
        <small aria-live="polite">{isUploading ? 'Uploading your photo…' : shownPhoto
          ? 'From your company directory' : 'Optional · PNG or JPG, up to 5 MB'}</small>
        <div className="auth-photo-actions">
          <Button ref={uploadButton} disabled={isUploading} onClick={() => fileInput.current?.click()}>
            <img src={upload} alt="" />{shownPhoto ? 'Replace photo' : 'Upload photo'}
          </Button>
          {shownPhoto && <Button appearance="ghost" onClick={clearPhoto}><img src={remove} alt="" />Remove</Button>}
        </div>
      </div>
      <input hidden ref={fileInput} type="file" accept="image/png,image/jpeg" onChange={event => {
        const selected = event.target.files?.[0]
        event.target.value = ''
        if (selected) readPhoto(selected)
      }} />
    </div>
    {error && <StockCallout variant="design-system" tone="error" title="Photo not uploaded"
      action="Try again" onAction={() => fileInput.current?.click()}>{error}</StockCallout>}
  </>
}
