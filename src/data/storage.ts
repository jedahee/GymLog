import type {
  AppData,
  Exercise,
  ExerciseKind,
  RoutineDay,
  SetLog,
  Settings,
  WorkoutExercise,
  WorkoutSession,
} from '../types'
import { todayKey } from '../lib/dates'
import { uid } from '../lib/id'
import { createInitialData, DEFAULT_SETTINGS } from './seed'

const STORAGE_KEY = 'gym-log:v1'

const LEGACY_SEED: Record<
  string,
  {
    name: string
    weekday: number
    exercises: Array<{
      id: string
      name: string
      kind: ExerciseKind
      sets: number
      target: number
      rest: number
    }>
  }
> = {
  'seed-push': {
    name: 'Empuje',
    weekday: 1,
    exercises: [
      { id: 'seed-bench', name: 'Press banca', kind: 'weight', sets: 4, target: 8, rest: 120 },
      { id: 'seed-ohp', name: 'Press militar', kind: 'weight', sets: 3, target: 10, rest: 90 },
      { id: 'seed-lateral', name: 'Elevaciones laterales', kind: 'weight', sets: 3, target: 12, rest: 60 },
      { id: 'seed-dips', name: 'Fondos en paralelas', kind: 'weight', sets: 3, target: 10, rest: 90 },
      { id: 'seed-plank', name: 'Plancha', kind: 'time', sets: 3, target: 45, rest: 60 },
    ],
  },
  'seed-pull': {
    name: 'Tirón',
    weekday: 3,
    exercises: [
      { id: 'seed-row', name: 'Remo con barra', kind: 'weight', sets: 4, target: 8, rest: 120 },
      { id: 'seed-pulldown', name: 'Jalón al pecho', kind: 'weight', sets: 3, target: 10, rest: 90 },
      { id: 'seed-curl', name: 'Curl con mancuernas', kind: 'weight', sets: 3, target: 12, rest: 60 },
      { id: 'seed-facepull', name: 'Face pull', kind: 'weight', sets: 3, target: 15, rest: 60 },
      { id: 'seed-hang', name: 'Colgado en barra', kind: 'time', sets: 3, target: 30, rest: 60 },
    ],
  },
  'seed-legs': {
    name: 'Piernas',
    weekday: 5,
    exercises: [
      { id: 'seed-squat', name: 'Sentadilla', kind: 'weight', sets: 4, target: 8, rest: 150 },
      { id: 'seed-rdl', name: 'Peso muerto rumano', kind: 'weight', sets: 3, target: 10, rest: 120 },
      { id: 'seed-press', name: 'Prensa de piernas', kind: 'weight', sets: 3, target: 12, rest: 90 },
      { id: 'seed-calf', name: 'Elevación de gemelos', kind: 'weight', sets: 4, target: 15, rest: 60 },
      { id: 'seed-wallsit', name: 'Wall sit', kind: 'time', sets: 3, target: 45, rest: 60 },
    ],
  },
}

export function createEmptySettings(): Settings {
  return { ...DEFAULT_SETTINGS }
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number.parseFloat(value.replace(',', '.'))
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const parsed = toFiniteNumber(value)
  if (parsed === null) return fallback
  return Math.min(max, Math.max(min, Math.round(parsed)))
}

function clampDecimal(value: unknown, min: number, max: number, fallback: number): number {
  const parsed = toFiniteNumber(value)
  if (parsed === null) return fallback
  return Math.min(max, Math.max(min, parsed))
}

function toText(value: unknown): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return ''
}

function normalizeSettings(raw: Partial<Settings> | undefined): Settings {
  return {
    defaultRest: clampNumber(raw?.defaultRest, 0, 600, DEFAULT_SETTINGS.defaultRest),
    weightIncrement: clampDecimal(raw?.weightIncrement, 0, 20, DEFAULT_SETTINGS.weightIncrement),
    timeIncrement: clampNumber(raw?.timeIncrement, 0, 60, DEFAULT_SETTINGS.timeIncrement),
    userName: typeof raw?.userName === 'string' ? raw.userName : '',
  }
}

function normalizeExercise(raw: Partial<Exercise> | null | undefined, fallbackRest: number): Exercise | null {
  if (!raw || typeof raw !== 'object') return null
  const name = typeof raw.name === 'string' ? raw.name.trim() : ''
  if (!name) return null
  const kind: ExerciseKind = raw.kind === 'time' ? 'time' : 'weight'
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
    name,
    kind,
    sets: clampNumber(raw.sets, 1, 12, 3),
    reps: clampNumber(raw.reps, 1, 60, 10),
    seconds: clampNumber(raw.seconds, 5, 600, 45),
    rest: clampNumber(raw.rest, 0, 600, fallbackRest),
    icon: typeof raw.icon === 'string' && raw.icon ? raw.icon : undefined,
  }
}

function normalizeDay(raw: Partial<RoutineDay> | null | undefined, fallbackRest: number): RoutineDay | null {
  if (!raw || typeof raw !== 'object') return null
  const name = typeof raw.name === 'string' ? raw.name.trim() : ''
  if (!name) return null
  const rawExercises = Array.isArray(raw.exercises) ? raw.exercises : []
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
    name,
    weekday: clampNumber(raw.weekday, 1, 7, 1),
    optional: raw.optional === true ? true : undefined,
    exercises: rawExercises
      .map((exercise) => normalizeExercise(exercise, fallbackRest))
      .filter((exercise): exercise is Exercise => exercise !== null),
  }
}

function normalizeSet(raw: Partial<SetLog> | null | undefined): SetLog {
  return {
    weight: toText(raw?.weight),
    reps: toText(raw?.reps),
    seconds: toText(raw?.seconds),
    done: Boolean(raw?.done),
  }
}

function normalizeWorkoutExercise(
  raw: Partial<WorkoutExercise> | null | undefined,
): WorkoutExercise | null {
  if (!raw || typeof raw !== 'object') return null
  const name = typeof raw.name === 'string' ? raw.name.trim() : ''
  if (!name) return null
  const kind: ExerciseKind = raw.kind === 'time' ? 'time' : 'weight'
  const targetSets = clampNumber(raw.targetSets, 1, 12, 3)
  const rawSets = Array.isArray(raw.sets) ? raw.sets : []
  const setCount = rawSets.length > 0 ? Math.min(rawSets.length, 20) : targetSets
  return {
    exerciseId: typeof raw.exerciseId === 'string' ? raw.exerciseId : '',
    name,
    kind,
    targetSets,
    targetReps: clampNumber(raw.targetReps, 0, 100, 10),
    targetSeconds: clampNumber(raw.targetSeconds, 0, 3600, 45),
    rest: clampNumber(raw.rest, 0, 600, DEFAULT_SETTINGS.defaultRest),
    icon: typeof raw.icon === 'string' && raw.icon ? raw.icon : undefined,
    sets: Array.from({ length: setCount }, (_, index) => normalizeSet(rawSets[index])),
  }
}

function normalizeSession(
  raw: Partial<WorkoutSession> | null | undefined,
): WorkoutSession | null {
  if (!raw || typeof raw !== 'object') return null
  const rawExercises = Array.isArray(raw.exercises) ? raw.exercises : []
  const exercises = rawExercises
    .map((exercise) => normalizeWorkoutExercise(exercise))
    .filter((exercise): exercise is WorkoutExercise => exercise !== null)
  if (exercises.length === 0) return null
  const date =
    typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : todayKey()
  const createdAt = toFiniteNumber(raw.createdAt) ?? Date.now()
  const finishedAt = toFiniteNumber(raw.finishedAt)
  const status = raw.status === 'done' ? 'done' : 'active'
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
    dayId: typeof raw.dayId === 'string' ? raw.dayId : '',
    dayName:
      typeof raw.dayName === 'string' && raw.dayName.trim() ? raw.dayName.trim() : 'Entrenamiento',
    date,
    createdAt,
    finishedAt: status === 'done' ? finishedAt ?? createdAt : null,
    status,
    exercises,
  }
}

export function normalizeData(raw: AppData): AppData {
  const settings = normalizeSettings(raw?.settings)
  const rawDays = Array.isArray(raw?.days) ? raw.days : []
  const days = rawDays
    .map((day) => normalizeDay(day, settings.defaultRest))
    .filter((day): day is RoutineDay => day !== null)

  const rawSessions = Array.isArray(raw?.sessions) ? raw.sessions : []
  const sessions = rawSessions
    .map((session) => normalizeSession(session))
    .filter((session): session is WorkoutSession => session !== null)

  const active = sessions.find(
    (session) => session.id === raw?.activeSessionId && session.status === 'active',
  )

  return {
    version: 1,
    days,
    sessions,
    settings,
    activeSessionId: active?.id ?? null,
  }
}

/** Update only the untouched original sample routines; keep custom days and all logs. */
export function migrateLegacySeedData(data: AppData): AppData {
  const legacyIds = Object.keys(LEGACY_SEED)
  const matchesLegacySeed = legacyIds.every((id) => {
    const expected = LEGACY_SEED[id]
    const day = data.days.find((item) => item.id === id)
    if (
      !day ||
      day.name !== expected.name ||
      day.weekday !== expected.weekday ||
      day.exercises.length !== expected.exercises.length
    ) {
      return false
    }

    return expected.exercises.every((expectedExercise, index) => {
      const actual = day.exercises[index]
      const actualTarget = actual.kind === 'weight' ? actual.reps : actual.seconds
      return (
        actual.id === expectedExercise.id &&
        actual.name === expectedExercise.name &&
        actual.kind === expectedExercise.kind &&
        actual.sets === expectedExercise.sets &&
        actualTarget === expectedExercise.target &&
        actual.rest === expectedExercise.rest
      )
    })
  })

  if (!matchesLegacySeed) return data

  const legacyIdSet = new Set(legacyIds)
  const currentSeedDays = createInitialData().days
  const currentSeedIds = new Set(currentSeedDays.map((day) => day.id))
  const customDays = data.days.filter(
    (day) => !legacyIdSet.has(day.id) && !currentSeedIds.has(day.id),
  )

  return { ...data, days: [...currentSeedDays, ...customDays] }
}

export function isAppData(value: unknown): value is AppData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<AppData>
  return Array.isArray(data.days) && Array.isArray(data.sessions) && Boolean(data.settings)
}

export function loadData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialData()
    const parsed: unknown = JSON.parse(raw)
    if (!isAppData(parsed)) return createInitialData()
    return migrateLegacySeedData(normalizeData(parsed))
  } catch {
    return createInitialData()
  }
}

export function saveData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage can fail in private mode or when full. The app keeps working in memory.
  }
}

export function backupFileName(): string {
  return `gym-log-copia-${todayKey()}.json`
}

export function downloadBackup(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = backupFileName()
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function storageSize(data: AppData): string {
  try {
    const bytes = new Blob([JSON.stringify(data)]).size
    return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
  } catch {
    return '—'
  }
}
