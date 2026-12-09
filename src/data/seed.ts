import type { AppData, Exercise, ExerciseKind, RoutineDay, Settings } from '../types'

function exercise(
  id: string,
  name: string,
  kind: ExerciseKind,
  sets: number,
  reps: number,
  seconds: number,
  rest: number,
): Exercise {
  return { id, name, kind, sets, reps, seconds, rest }
}

export const DEFAULT_SETTINGS: Settings = {
  defaultRest: 90,
  weightIncrement: 2.5,
  timeIncrement: 5,
  userName: '',
}

const SEED_DAYS: RoutineDay[] = [
  {
    id: 'seed-push',
    name: 'Empuje',
    weekday: 1,
    exercises: [
      exercise('seed-bench', 'Press banca', 'weight', 4, 8, 0, 120),
      exercise('seed-ohp', 'Press militar', 'weight', 3, 10, 0, 90),
      exercise('seed-lateral', 'Elevaciones laterales', 'weight', 3, 12, 0, 60),
      exercise('seed-dips', 'Fondos en paralelas', 'weight', 3, 10, 0, 90),
      exercise('seed-plank', 'Plancha', 'time', 3, 0, 45, 60),
    ],
  },
  {
    id: 'seed-pull',
    name: 'Tirón',
    weekday: 3,
    exercises: [
      exercise('seed-row', 'Remo con barra', 'weight', 4, 8, 0, 120),
      exercise('seed-pulldown', 'Jalón al pecho', 'weight', 3, 10, 0, 90),
      exercise('seed-curl', 'Curl con mancuernas', 'weight', 3, 12, 0, 60),
      exercise('seed-facepull', 'Face pull', 'weight', 3, 15, 0, 60),
      exercise('seed-hang', 'Colgado en barra', 'time', 3, 0, 30, 60),
    ],
  },
  {
    id: 'seed-legs',
    name: 'Piernas',
    weekday: 5,
    exercises: [
      exercise('seed-squat', 'Sentadilla', 'weight', 4, 8, 0, 150),
      exercise('seed-rdl', 'Peso muerto rumano', 'weight', 3, 10, 0, 120),
      exercise('seed-press', 'Prensa de piernas', 'weight', 3, 12, 0, 90),
      exercise('seed-calf', 'Elevación de gemelos', 'weight', 4, 15, 0, 60),
      exercise('seed-wallsit', 'Wall sit', 'time', 3, 0, 45, 60),
    ],
  },
]

export function createInitialData(): AppData {
  return {
    version: 1,
    days: structuredClone(SEED_DAYS),
    sessions: [],
    settings: { ...DEFAULT_SETTINGS },
    activeSessionId: null,
  }
}
