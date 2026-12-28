import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  AppData,
  RoutineDay,
  SetLog,
  Settings,
  WorkoutExercise,
  WorkoutSession,
} from './types'
import { createInitialData } from './data/seed'
import { loadData, normalizeData, saveData } from './data/storage'
import { findLastExercise } from './lib/stats'
import { todayKey } from './lib/dates'
import { uid } from './lib/id'

interface StoreValue {
  data: AppData
  activeSession: WorkoutSession | null
  saveDay: (day: RoutineDay) => void
  deleteDay: (id: string) => void
  startSession: (dayId: string, date?: string) => string | null
  updateSessionDate: (sessionId: string, date: string) => void
  updateSet: (
    sessionId: string,
    exerciseIndex: number,
    setIndex: number,
    patch: Partial<SetLog>,
  ) => void
  setAllSetValues: (
    sessionId: string,
    exerciseIndex: number,
    patch: { weight?: string; seconds?: string },
  ) => void
  finishSession: (id: string) => void
  discardSession: (id: string) => void
  deleteSession: (id: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  importData: (data: AppData) => void
  resetData: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function buildExercises(day: RoutineDay, sessions: WorkoutSession[]): WorkoutExercise[] {
  return day.exercises.map((exercise) => {
    const last = findLastExercise(sessions, { id: exercise.id, name: exercise.name })
    const previous = last?.exercise
    const sets: SetLog[] = Array.from({ length: exercise.sets }, (_, index) => {
      const previousSet =
        previous?.sets[Math.min(index, previous.sets.length - 1)] ??
        previous?.sets[previous.sets.length - 1]
      return {
        weight: exercise.kind === 'weight' ? previousSet?.weight ?? '' : '',
        reps: exercise.kind === 'weight' ? previousSet?.reps ?? String(exercise.reps) : '',
        seconds: exercise.kind === 'time' ? previousSet?.seconds ?? String(exercise.seconds) : '',
        done: false,
      }
    })
    return {
      exerciseId: exercise.id,
      name: exercise.name,
      kind: exercise.kind,
      targetSets: exercise.sets,
      targetReps: exercise.reps,
      targetSeconds: exercise.seconds,
      rest: exercise.rest,
      icon: exercise.icon,
      sets,
    }
  })
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const activeSession = useMemo(
    () => data.sessions.find((session) => session.id === data.activeSessionId && session.status === 'active') ?? null,
    [data],
  )

  const saveDay = useCallback((day: RoutineDay) => {
    const prepared: RoutineDay = {
      ...day,
      id: day.id || uid(),
      name: day.name.trim() || 'Día sin nombre',
      exercises: day.exercises.map((exercise) => ({
        ...exercise,
        id: exercise.id || uid(),
        name: exercise.name.trim() || 'Ejercicio',
      })),
    }
    setData((prev) => {
      const exists = prev.days.some((item) => item.id === prepared.id)
      return {
        ...prev,
        days: exists
          ? prev.days.map((item) => (item.id === prepared.id ? prepared : item))
          : [...prev.days, prepared],
      }
    })
  }, [])

  const deleteDay = useCallback((id: string) => {
    setData((prev) => ({ ...prev, days: prev.days.filter((day) => day.id !== id) }))
  }, [])

  const startSession = useCallback(
    (dayId: string, date: string = todayKey()): string | null => {
      const day = data.days.find((item) => item.id === dayId)
      if (!day) return null
      const id = uid()
      const session: WorkoutSession = {
        id,
        dayId: day.id,
        dayName: day.name,
        date,
        createdAt: Date.now(),
        finishedAt: null,
        status: 'active',
        exercises: buildExercises(day, data.sessions),
      }
      setData((prev) => ({
        ...prev,
        sessions: [session, ...prev.sessions.filter((item) => item.status !== 'active')],
        activeSessionId: id,
      }))
      return id
    },
    [data.days, data.sessions],
  )

  const updateSet = useCallback(
    (sessionId: string, exerciseIndex: number, setIndex: number, patch: Partial<SetLog>) => {
      setData((prev) => ({
        ...prev,
        sessions: prev.sessions.map((session) => {
          if (session.id !== sessionId) return session
          return {
            ...session,
            exercises: session.exercises.map((exercise, index) => {
              if (index !== exerciseIndex) return exercise
              return {
                ...exercise,
                sets: exercise.sets.map((set, setIndex2) =>
                  setIndex2 === setIndex ? { ...set, ...patch } : set,
                ),
              }
            }),
          }
        }),
      }))
    },
    [],
  )

  const setAllSetValues = useCallback(
    (sessionId: string, exerciseIndex: number, patch: { weight?: string; seconds?: string }) => {
      setData((prev) => ({
        ...prev,
        sessions: prev.sessions.map((session) => {
          if (session.id !== sessionId) return session
          return {
            ...session,
            exercises: session.exercises.map((exercise, index) => {
              if (index !== exerciseIndex) return exercise
              return {
                ...exercise,
                sets: exercise.sets.map((set) => ({ ...set, ...patch })),
              }
            }),
          }
        }),
      }))
    },
    [],
  )

  const finishSession = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((session) =>
        session.id === id
          ? { ...session, status: 'done', finishedAt: Date.now(), date: session.date || todayKey() }
          : session,
      ),
      activeSessionId: prev.activeSessionId === id ? null : prev.activeSessionId,
    }))
  }, [])

  const discardSession = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((session) => session.id !== id),
      activeSessionId: prev.activeSessionId === id ? null : prev.activeSessionId,
    }))
  }, [])

  const deleteSession = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((session) => session.id !== id),
      activeSessionId: prev.activeSessionId === id ? null : prev.activeSessionId,
    }))
  }, [])

  const updateSessionDate = useCallback((sessionId: string, date: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((session) =>
        session.id === sessionId ? { ...session, date } : session,
      ),
    }))
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const importData = useCallback((next: AppData) => {
    setData(normalizeData(next))
  }, [])

  const resetData = useCallback(() => {
    setData(createInitialData())
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      data,
      activeSession,
      saveDay,
      deleteDay,
      startSession,
      updateSessionDate,
      updateSet,
      setAllSetValues,
      finishSession,
      discardSession,
      deleteSession,
      updateSettings,
      importData,
      resetData,
    }),
    [
      data,
      activeSession,
      saveDay,
      deleteDay,
      startSession,
      updateSessionDate,
      updateSet,
      setAllSetValues,
      finishSession,
      discardSession,
      deleteSession,
      updateSettings,
      importData,
      resetData,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used within StoreProvider')
  return value
}
