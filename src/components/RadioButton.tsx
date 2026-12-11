import onIcon from '../assets/design-system/warehouse-radio-on.svg'

export function RadioButton({ isSelected = false }: { isSelected?: boolean }) {
  if (isSelected) return <img className="warehouse-radio-indicator" src={onIcon} alt="" width={20} height={20} />

  return <svg className="warehouse-radio-indicator" aria-hidden="true" width={20} height={20} viewBox="0 0 20 20" fill="none">
    <circle cx={10} cy={10} r={8.25} strokeWidth={1.5} stroke="var(--semantic-colors-border-strong-subtle-default)" />
  </svg>
}
