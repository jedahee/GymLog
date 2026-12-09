import type { ReactNode } from 'react'
import { ChevronLeft, Minus, Plus } from 'lucide-react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  eyebrow?: string
  onBack?: () => void
  action?: ReactNode
}

export function PageHeader({ title, subtitle, eyebrow, onBack, action }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header-row">
        {onBack && (
          <button className="icon-btn page-back" onClick={onBack} aria-label="Volver">
            <ChevronLeft size={22} />
          </button>
        )}
        <div className="page-header-text">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action && <div className="page-header-action">{action}</div>}
      </div>
    </header>
  )
}

interface EmptyStateProps {
  icon: ReactNode
  title: string
  text: string
  action?: ReactNode
}

export function EmptyState({ icon, title, text, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  )
}

interface StepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  label?: string
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  suffix,
  label,
}: StepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next))
  return (
    <div className="stepper-wrap">
      {label && <span className="field-label">{label}</span>}
      <div className="stepper">
        <button
          type="button"
          className="stepper-btn"
          onClick={() => onChange(clamp(value - step))}
          aria-label={`Restar ${label ?? ''}`}
        >
          <Minus size={18} />
        </button>
        <div className="stepper-value">
          <strong>{value}</strong>
          {suffix && <span>{suffix}</span>}
        </div>
        <button
          type="button"
          className="stepper-btn"
          onClick={() => onChange(clamp(value + step))}
          aria-label={`Sumar ${label ?? ''}`}
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  )
}

interface SegmentedProps<T extends string> {
  value: T
  options: Array<{ value: T; label: string; icon?: ReactNode }>
  onChange: (value: T) => void
  ariaLabel?: string
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div className="segmented" role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`segmented-item ${value === option.value ? 'active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  )
}

interface StatTileProps {
  label: string
  value: ReactNode
  hint?: string
  accent?: boolean
}

export function StatTile({ label, value, hint, accent }: StatTileProps) {
  return (
    <div className={`stat-tile ${accent ? 'stat-accent' : ''}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  )
}
