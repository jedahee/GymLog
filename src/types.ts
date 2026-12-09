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
  /** Optional icon key for visual identification. */
  icon?: string
}

export interface RoutineDay {
  id: string
  name: string
  /** ISO weekday: 1 = Monday ... 7 = Sunday. */
  weekday: number
  /**
   * Optional sessions (for example the plan to get back after a break).
   * They can be started any day and do not count toward the weekly goal.
   */
  optional?: boolean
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
  icon?: string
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
