import { Button } from './Button'
import plus from '../assets/design-system/iconography/plus.svg'

export function DropdownFooter({ label, isDisabled, onClick }: { label: string; isDisabled?: boolean; onClick?: () => void }) {
  return <Button appearance="ghost" leadingIcon={plus} disabled={isDisabled} onClick={onClick}>{label}</Button>
}
