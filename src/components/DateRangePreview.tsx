import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { CustomDateRange, type DateRange } from './CustomDateRange'
import { exampleRange, previewName } from './dateRangeDocumentationData'

const formatDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

export function DateRangePreview() {
  const [isEmbedded, setIsEmbedded] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [range, setRange] = useState(exampleRange)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const shouldRestoreFocus = useRef(false)
  const dialogId = useId()
  const titleId = useId()

  useLayoutEffect(() => {
    if (isDialogOpen) dialog.current?.showModal()
    else if (!isEmbedded && shouldRestoreFocus.current) {
      trigger.current?.focus({ preventScroll: true })
      shouldRestoreFocus.current = false
    }
  }, [isDialogOpen, isEmbedded])

  function close() {
    shouldRestoreFocus.current = true
    dialog.current?.close()
    setIsDialogOpen(false)
    setIsEmbedded(false)
  }

  function apply(value: DateRange) {
    setRange(value)
    close()
  }

  function focusBoundaryControl(edge: 'first' | 'last') {
    const controls = dialog.current?.querySelectorAll<HTMLElement>('input, button:enabled')
    if (!controls?.length) return
    controls[edge === 'first' ? 0 : controls.length - 1].focus()
  }

  return <figure className="date-range-docs-preview">
    {isEmbedded ? <CustomDateRange variant="embedded" value={range} onApply={apply} onCancel={close} />
      : <div className="date-range-docs-trigger">
        <p role="status">{formatDate.format(new Date(range.start))} – {formatDate.format(new Date(range.end))}</p>
        <Button ref={trigger} aria-haspopup="dialog" aria-controls={dialogId} aria-expanded={isDialogOpen} onClick={() => setIsDialogOpen(true)}>Custom</Button>
      </div>}
    <figcaption>{previewName}</figcaption>
    <dialog ref={dialog} id={dialogId} className="date-range-docs-dialog" aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); close() }}>
      {isDialogOpen && <>
        <span className="date-range-docs-focus-boundary" tabIndex={0}
          onFocus={event => focusBoundaryControl(dialog.current?.contains(event.relatedTarget) ? 'last' : 'first')} />
        <CustomDateRange variant="embedded" headingId={titleId} value={range} onApply={apply} onCancel={close} />
        <span className="date-range-docs-focus-boundary" tabIndex={0} onFocus={() => focusBoundaryControl('first')} />
      </>}
    </dialog>
  </figure>
}
