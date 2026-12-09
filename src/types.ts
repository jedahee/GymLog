export type ExerciseKind = 'weight' | 'time'

export interface Exercise {
  id: string
  name: string
  kind: ExerciseKind
  sets: number
  /** Target reps for weight exercises. */
  reps: number
  /** Target seconds for timed exercises. */
  seconds: number
  /** Rest between sets, in seconds. */
  rest: number
}

export interface RoutineDay {
  id: string
  name: string
  /** ISO weekday: 1 = Monday ... 7 = Sunday. */
  weekday: number
  exercises: Exercise[]
}

export interface SetLog {
  weight: string
  reps: string
  seconds: string
  done: boolean
}

export interface WorkoutExercise {
  exerciseId: string
  name: string
  kind: ExerciseKind
  targetSets: number
  targetReps: number
  targetSeconds: number
  rest: number
  sets: SetLog[]
}

export interface WorkoutSession {
  id: string
  dayId: string
  dayName: string
  /** Local date in YYYY-MM-DD format. */
  date: string
  createdAt: number
  finishedAt: number | null
  status: 'active' | 'done'
  exercises: WorkoutExercise[]
}

export interface Settings {
  defaultRest: number
  weightIncrement: number
  timeIncrement: number
  userName: string
}

export interface AppData {
  version: number
  days: RoutineDay[]
  sessions: WorkoutSession[]
  settings: Settings
  activeSessionId: string | null
}

export interface Suggestion {
  label: string
  weight?: string
  seconds?: string
}
