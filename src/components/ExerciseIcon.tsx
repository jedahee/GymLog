import { getExerciseVisual, guessExerciseIcon } from '../lib/exerciseIcons'

interface ExerciseIconProps {
  icon?: string
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}

export function ExerciseIcon({ icon, name, size = 'md', className = '' }: ExerciseIconProps) {
  const visual = getExerciseVisual(icon ?? guessExerciseIcon(name))
  return (
    <span
      className={`exercise-icon tone-${visual.tone} size-${size} ${className}`.trim()}
      aria-hidden="true"
      title={visual.label}
    >
      <span className="exercise-icon-emoji">{visual.emoji}</span>
    </span>
  )
}
