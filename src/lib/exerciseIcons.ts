export interface ExerciseVisual {
  emoji: string
  label: string
  /** Tailwind-less color hint for the badge background. */
  tone: 'back' | 'chest' | 'legs' | 'arms' | 'shoulders' | 'core' | 'default'
}

const VISUALS: Record<string, ExerciseVisual> = {
  back: { emoji: '🦾', label: 'Espalda', tone: 'back' },
  row: { emoji: '🚣', label: 'Remo', tone: 'back' },
  latPulldown: { emoji: '⬇️', label: 'Jalón al pecho', tone: 'back' },
  pullup: { emoji: '🧗', label: 'Dominadas', tone: 'back' },
  chest: { emoji: '🫁', label: 'Pecho', tone: 'chest' },
  bench: { emoji: '🏋️', label: 'Empuje en banco', tone: 'chest' },
  fly: { emoji: '👐', label: 'Aperturas', tone: 'chest' },
  chestMachine: { emoji: '🦋', label: 'Máquina de pecho', tone: 'chest' },
  legs: { emoji: '🦵', label: 'Piernas', tone: 'legs' },
  squat: { emoji: '🏋️', label: 'Sentadilla', tone: 'legs' },
  legPress: { emoji: '🦿', label: 'Prensa', tone: 'legs' },
  lunge: { emoji: '🚶', label: 'Zancadas', tone: 'legs' },
  legCurl: { emoji: '🦵', label: 'Flexión de piernas', tone: 'legs' },
  calf: { emoji: '🦶', label: 'Gemelos', tone: 'legs' },
  shoulders: { emoji: '🤷', label: 'Hombros', tone: 'shoulders' },
  overhead: { emoji: '🙌', label: 'Empuje vertical', tone: 'shoulders' },
  lateralRaise: { emoji: '🪽', label: 'Laterales', tone: 'shoulders' },
  biceps: { emoji: '💪', label: 'Bíceps', tone: 'arms' },
  curl: { emoji: '💪', label: 'Flexión de bíceps', tone: 'arms' },
  triceps: { emoji: '🔱', label: 'Tríceps', tone: 'arms' },
  tricepsExt: { emoji: '⚡', label: 'Extensión tríceps', tone: 'arms' },
  core: { emoji: '🔥', label: 'Abdominales', tone: 'core' },
  crunch: { emoji: '🔥', label: 'Encogimiento abdominal', tone: 'core' },
  plank: { emoji: '🧱', label: 'Plancha', tone: 'core' },
}

/** Best-effort icon inference so new exercises typed by name still show a visual. */
const NAME_HINTS: Array<[RegExp, string]> = [
  [/gemelo|pantorrilla|calf/i, 'calf'],
  [/flexi[oó]n de piernas|flexionar las piernas|femoral|isquio|peso muerto|rumano|\brdl\b|leg curl/i, 'legCurl'],
  [/zancada|lunge|b[uú]lgar/i, 'lunge'],
  [/sentadilla|squat/i, 'squat'],
  [/prensa|leg press/i, 'legPress'],
  [/jal[oó]n|tir[oó]n|polea alta|pulldown|lat\b/i, 'latPulldown'],
  [/dominada|pull.?up|colgado/i, 'pullup'],
  [/remo|\brow\b/i, 'row'],
  [/m[aá]quina de pecho|peck|contractora|mariposa/i, 'chestMachine'],
  [/apertura|\bfly\b|pec deck/i, 'fly'],
  [/empuje.*(banco|plano|inclinad|declinad)|press.*(banco|banca|pecho|inclinad|declinad)|banca|bench|incline|declin/i, 'bench'],
  [/franc[eé]s|fondos|pushdown|tr[ií]ceps|extensi[oó]n/i, 'triceps'],
  [/flexi[oó]n de b[ií]ceps|martillo|curl|b[ií]ceps/i, 'curl'],
  [/empujar.*(cabeza|vertical)|empuje vertical|militar|\bohp\b|press hombro|hombro/i, 'overhead'],
  [/lateral|hacia los lados/i, 'lateralRaise'],
  [/frontal|hacia delante/i, 'shoulders'],
  [/encogimiento|abdominal|crunch|plancha|plank|abdomen|\bcore\b/i, 'crunch'],
]

export function getExerciseVisual(icon?: string): ExerciseVisual {
  if (icon && VISUALS[icon]) return VISUALS[icon]
  return { emoji: '🏋️', label: 'Ejercicio', tone: 'default' }
}

export function getExerciseEmoji(icon?: string): string {
  return getExerciseVisual(icon).emoji
}

export function guessExerciseIcon(name?: string): string | undefined {
  if (!name) return undefined
  for (const [pattern, icon] of NAME_HINTS) {
    if (pattern.test(name)) return icon
  }
  return undefined
}
