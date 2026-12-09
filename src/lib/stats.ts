import type {
  AppData,
  ExerciseKind,
  RoutineDay,
  Settings,
  Suggestion,
  WorkoutExercise,
  WorkoutSession,
} from '../types'
import { formatSeconds, formatShort, formatWeight, startOfWeek, toNumber, weekDates } from './dates'

export function doneSessions(sessions: WorkoutSession[]): WorkoutSession[] {
  return sessions.filter((session) => session.status === 'done')
}

function timestamp(session: WorkoutSession): number {
  return session.finishedAt ?? session.createdAt
}

export function sortSessionsDesc(sessions: WorkoutSession[]): WorkoutSession[] {
  return [...sessions].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date)
    return byDate !== 0 ? byDate : timestamp(b) - timestamp(a)
  })
}

export function sortSessionsAsc(sessions: WorkoutSession[]): WorkoutSession[] {
  return [...sessions].sort((a, b) => {
    const byDate = a.date.localeCompare(b.date)
    return byDate !== 0 ? byDate : timestamp(a) - timestamp(b)
  })
}

export function doneSets(exercise: WorkoutExercise) {
  return exercise.sets.filter((set) => set.done)
}

export function exerciseMaxWeight(exercise: WorkoutExercise): number {
  return doneSets(exercise).reduce((max, set) => Math.max(max, toNumber(set.weight)), 0)
}

export function exerciseMaxSeconds(exercise: WorkoutExercise): number {
  return doneSets(exercise).reduce((max, set) => Math.max(max, toNumber(set.seconds)), 0)
}

export function exerciseTotalSeconds(exercise: WorkoutExercise): number {
  return doneSets(exercise).reduce((total, set) => total + toNumber(set.seconds), 0)
}

export function sessionSetsDone(session: WorkoutSession): number {
  return session.exercises.reduce((total, exercise) => total + doneSets(exercise).length, 0)
}

export function sessionTotalSets(session: WorkoutSession): number {
  return session.exercises.reduce((total, exercise) => total + exercise.sets.length, 0)
}

export function sessionVolume(session: WorkoutSession): number {
  return session.exercises.reduce((total, exercise) => {
    if (exercise.kind !== 'weight') return total
    return (
      total +
      doneSets(exercise).reduce(
        (sum, set) => sum + toNumber(set.weight) * toNumber(set.reps),
        0,
      )
    )
  }, 0)
}

export function sessionTimeSeconds(session: WorkoutSession): number {
  return session.exercises.reduce(
    (total, exercise) => (exercise.kind === 'time' ? total + exerciseTotalSeconds(exercise) : total),
    0,
  )
}

export function sessionDurationMs(session: WorkoutSession): number {
  if (!session.finishedAt) return 0
  return Math.max(0, session.finishedAt - session.createdAt)
}

export function dayTotalSets(day: RoutineDay): number {
  return day.exercises.reduce((total, exercise) => total + exercise.sets, 0)
}

export function estimatedMinutes(day: RoutineDay): number {
  const seconds = day.exercises.reduce((total, exercise) => {
    const work = exercise.kind === 'weight' ? exercise.reps * 4 : exercise.seconds
    return total + exercise.sets * (work + exercise.rest)
  }, 0)
  return Math.max(10, Math.round(seconds / 60 / 5) * 5)
}

/** Text such as "40 kg × 8 · 8 · 7" or "45 s · 45 s · 40 s". */
export function performanceText(exercise: WorkoutExercise): string | null {
  const sets = doneSets(exercise)
  if (sets.length === 0) return null
  if (exercise.kind === 'weight') {
    const weights = sets.map((set) => toNumber(set.weight))
    const sameWeight = weights.every((weight) => Math.abs(weight - weights[0]) < 0.001)
    if (sameWeight) {
      return `${formatWeight(weights[0])} × ${sets.map((set) => set.reps || '—').join(' · ')}`
    }
    return sets
      .map((set) => `${formatWeight(toNumber(set.weight))} × ${set.reps || '—'}`)
      .join(' · ')
  }
  return sets.map((set) => formatSeconds(toNumber(set.seconds))).join(' · ')
}

export function findLastExercise(
  sessions: WorkoutSession[],
  match: { id?: string; name: string },
  excludeSessionId?: string,
): { session: WorkoutSession; exercise: WorkoutExercise } | null {
  const wantedName = match.name.trim().toLowerCase()
  const ordered = sortSessionsDesc(doneSessions(sessions))
  for (const session of ordered) {
    if (session.id === excludeSessionId) continue
    for (const exercise of session.exercises) {
      const sameName = exercise.name.trim().toLowerCase() === wantedName
      const sameId = Boolean(match.id && exercise.exerciseId === match.id)
      if (sameName || sameId) {
        if (doneSets(exercise).length === 0) continue
        return { session, exercise }
      }
    }
  }
  return null
}

export function getSuggestion(
  exercise: WorkoutExercise,
  last: WorkoutExercise | null,
  settings: Settings,
): Suggestion | null {
  if (!last) return null
  const sets = doneSets(last)
  if (sets.length === 0 || sets.length < exercise.targetSets) return null

  if (exercise.kind === 'weight') {
    if (sets.some((set) => toNumber(set.reps) < exercise.targetReps)) return null
    const maxWeight = exerciseMaxWeight(last)
    if (maxWeight <= 0 || settings.weightIncrement <= 0) return null
    const next = Math.round((maxWeight + settings.weightIncrement) * 100) / 100
    return {
      label: `Prueba con ${formatWeight(next)}`,
      weight: String(next),
    }
  }

  if (sets.some((set) => toNumber(set.seconds) < exercise.targetSeconds)) return null
  const maxSeconds = exerciseMaxSeconds(last)
  if (maxSeconds <= 0 || settings.timeIncrement <= 0) return null
  const next = maxSeconds + settings.timeIncrement
  return {
    label: `Prueba con ${formatSeconds(next)}`,
    seconds: String(next),
  }
}

export interface WeekAttendance {
  dates: string[]
  doneDates: string[]
  count: number
  target: number
  complete: boolean
  plannedDays: RoutineDay[]
}

export function weekAttendance(data: AppData, anchor: string): WeekAttendance {
  const dates = weekDates(anchor)
  const optionalDayIds = new Set(
    data.days.filter((day) => day.optional).map((day) => day.id),
  )
  const done = doneSessions(data.sessions).filter(
    (session) => dates.includes(session.date) && !optionalDayIds.has(session.dayId),
  )
  const doneDates = [...new Set(done.map((session) => session.date))]
  const plannedDays = data.days.filter(
    (day) => !day.optional && dates.some((date) => isoDayOf(date) === day.weekday),
  )
  return {
    dates,
    doneDates,
    count: doneDates.length,
    target: plannedDays.length,
    complete: plannedDays.length > 0 && doneDates.length >= plannedDays.length,
    plannedDays,
  }
}

function isoDayOf(dateKey: string): number {
  const [year, month, day] = dateKey.split('-').map(Number)
  const weekday = new Date(year, month - 1, day, 12).getDay()
  return weekday === 0 ? 7 : weekday
}

export interface PersonalRecord {
  value: number
  date: string | null
}

export interface ExerciseEntry {
  session: WorkoutSession
  exercise: WorkoutExercise
}

export interface ExerciseSummary {
  name: string
  kind: ExerciseKind
  icon?: string
  entries: ExerciseEntry[]
  lastDate: string | null
  lastText: string | null
  lastSession: WorkoutSession | null
  lastExercise: WorkoutExercise | null
  record: PersonalRecord
  points: Array<{ label: string; value: number }>
}

function valueOf(exercise: WorkoutExercise): number {
  return exercise.kind === 'weight' ? exerciseMaxWeight(exercise) : exerciseMaxSeconds(exercise)
}

export function weeklyPoints(entries: ExerciseEntry[]) {
  const map = new Map<string, number>()
  for (const entry of entries) {
    const week = startOfWeek(entry.session.date)
    const value = valueOf(entry.exercise)
    map.set(week, Math.max(map.get(week) ?? 0, value))
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, value]) => ({ label: formatShort(week), value }))
    .filter((point) => point.value > 0)
}

export function summarizeExercises(data: AppData): ExerciseSummary[] {
  const map = new Map<
    string,
    {
      name: string
      kind: ExerciseKind
      icon?: string
      entries: ExerciseEntry[]
      routineKind?: ExerciseKind
    }
  >()

  for (const day of data.days) {
    for (const exercise of day.exercises) {
      const key = exercise.name.trim().toLowerCase()
      if (!key) continue
      const current = map.get(key)
      map.set(key, {
        name: exercise.name.trim(),
        kind: exercise.kind,
        icon: current?.icon ?? exercise.icon,
        entries: current?.entries ?? [],
        routineKind: exercise.kind,
      })
    }
  }

  for (const session of doneSessions(data.sessions)) {
    for (const exercise of session.exercises) {
      if (doneSets(exercise).length === 0) continue
      const key = exercise.name.trim().toLowerCase()
      if (!key) continue
      const current = map.get(key)
      if (current) {
        current.entries.push({ session, exercise })
        current.icon = current.icon ?? exercise.icon
      } else {
        map.set(key, {
          name: exercise.name.trim(),
          kind: exercise.kind,
          icon: exercise.icon,
          entries: [{ session, exercise }],
        })
      }
    }
  }

  const summaries: ExerciseSummary[] = []
  for (const item of map.values()) {
    const entries = [...item.entries].sort((a, b) => {
      const byDate = a.session.date.localeCompare(b.session.date)
      return byDate !== 0 ? byDate : timestamp(a.session) - timestamp(b.session)
    })
    const last = entries[entries.length - 1] ?? null
    let record: PersonalRecord = { value: 0, date: null }
    for (const entry of entries) {
      const value = valueOf(entry.exercise)
      if (value > record.value) {
        record = { value, date: entry.session.date }
      }
    }
    summaries.push({
      name: item.name,
      kind: item.routineKind ?? item.kind,
      icon: item.icon,
      entries,
      lastDate: last?.session.date ?? null,
      lastText: last ? performanceText(last.exercise) : null,
      lastSession: last?.session ?? null,
      lastExercise: last?.exercise ?? null,
      record,
      points: weeklyPoints(entries),
    })
  }

  return summaries.sort((a, b) => {
    if (a.lastDate && b.lastDate) return b.lastDate.localeCompare(a.lastDate)
    if (a.lastDate) return -1
    if (b.lastDate) return 1
    return a.name.localeCompare(b.name)
  })
}

export interface SessionPR {
  name: string
  kind: ExerciseKind
  value: number
  previous: number
}

export function sessionPRs(session: WorkoutSession, allSessions: WorkoutSession[]): SessionPR[] {
  const currentStamp = timestamp(session)
  const previousSessions = doneSessions(allSessions).filter(
    (other) => other.id !== session.id && timestamp(other) < currentStamp,
  )
  const prs: SessionPR[] = []

  for (const exercise of session.exercises) {
    if (doneSets(exercise).length === 0) continue
    const value = valueOf(exercise)
    if (value <= 0) continue
    let previous = 0
    const wanted = exercise.name.trim().toLowerCase()
    for (const other of previousSessions) {
      for (const otherExercise of other.exercises) {
        if (otherExercise.name.trim().toLowerCase() !== wanted) continue
        previous = Math.max(previous, valueOf(otherExercise))
      }
    }
    if (value > previous) {
      prs.push({ name: exercise.name, kind: exercise.kind, value, previous })
    }
  }
  return prs
}
