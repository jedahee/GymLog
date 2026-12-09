import type { AppData, Exercise, RoutineDay, Settings } from '../types'

const REST = 90

/** Weighted exercise with the default plan: 4 sets x 12 reps, 90 s rest. */
function exercise(id: string, name: string, icon: string): Exercise {
  return {
    id,
    name,
    kind: 'weight',
    sets: 4,
    reps: 12,
    seconds: 0,
    rest: REST,
    icon,
  }
}

/** Lighter version for the first week back after a break. */
function comebackExercise(id: string, name: string, icon: string): Exercise {
  return { ...exercise(id, name, icon), sets: 3 }
}

export const DEFAULT_SETTINGS: Settings = {
  defaultRest: REST,
  weightIncrement: 2.5,
  timeIncrement: 5,
  userName: '',
}

const SEED_DAYS: RoutineDay[] = [
  {
    id: 'seed-tue-back',
    name: 'Espalda, bíceps y abdominales',
    weekday: 2,
    exercises: [
      exercise('seed-lat-pulldown', 'Jalón al pecho en polea alta', 'latPulldown'),
      exercise('seed-row', 'Remo inclinado con barra', 'row'),
      exercise('seed-row-cable', 'Remo sentado en polea baja', 'row'),
      exercise('seed-pullup', 'Dominadas (con ayuda si hace falta)', 'pullup'),
      exercise('seed-row-dumbbell', 'Remo a una mano con mancuerna', 'row'),
      exercise('seed-curl', 'Bíceps con mancuernas (doblar los codos)', 'curl'),
      exercise('seed-hammer-curl', 'Bíceps con mancuernas (palmas enfrentadas)', 'curl'),
      exercise('seed-curl-bar', 'Bíceps con barra (doblar los codos)', 'biceps'),
      exercise('seed-crunch-tue', 'Abdominales tumbado (elevar el tronco)', 'crunch'),
    ],
  },
  {
    id: 'seed-wed-chest',
    name: 'Pecho, tríceps y abdominales',
    weekday: 3,
    exercises: [
      exercise('seed-bench', 'Press de pecho tumbado con barra (press banca)', 'bench'),
      exercise('seed-incline', 'Press de pecho inclinado con mancuernas', 'bench'),
      exercise('seed-decline', 'Press de pecho declinado con barra', 'bench'),
      exercise('seed-fly', 'Aperturas de pecho con mancuernas', 'fly'),
      exercise('seed-peck-deck', 'Aperturas en máquina de pecho', 'chestMachine'),
      exercise('seed-triceps-pushdown', 'Empujar la polea hacia abajo (tríceps)', 'tricepsExt'),
      exercise('seed-skullcrusher', 'Extender los brazos tumbado con barra (tríceps)', 'triceps'),
      exercise('seed-dips', 'Fondos en barras paralelas', 'triceps'),
      exercise('seed-crunch-wed', 'Abdominales tumbado (elevar el tronco)', 'crunch'),
    ],
  },
  {
    id: 'seed-thu-legs',
    name: 'Piernas y hombros',
    weekday: 4,
    exercises: [
      exercise('seed-squat', 'Sentadilla con barra', 'squat'),
      exercise('seed-leg-press', 'Prensa de piernas', 'legPress'),
      exercise('seed-rdl', 'Peso muerto rumano con barra (parte trasera de las piernas)', 'legs'),
      exercise('seed-lunge', 'Zancadas con mancuernas', 'lunge'),
      exercise('seed-leg-curl', 'Flexionar las piernas en máquina (parte trasera)', 'legCurl'),
      exercise('seed-calf-standing', 'Elevación de gemelos de pie', 'calf'),
      exercise('seed-calf-seated', 'Elevación de gemelos sentado', 'calf'),
      exercise('seed-ohp', 'Empujar la barra por encima de la cabeza (hombros)', 'overhead'),
      exercise('seed-lateral', 'Separar los brazos hacia los lados con mancuernas', 'lateralRaise'),
      exercise('seed-front-raise', 'Levantar las mancuernas hacia delante', 'shoulders'),
    ],
  },
  {
    id: 'seed-comeback-a',
    name: 'Vuelta A · cuerpo completo',
    weekday: 1,
    optional: true,
    exercises: [
      comebackExercise('seed-cb-squat', 'Sentadilla con barra', 'squat'),
      comebackExercise('seed-cb-bench', 'Press de pecho tumbado con barra (press banca)', 'bench'),
      comebackExercise('seed-cb-lat', 'Jalón al pecho en polea alta', 'latPulldown'),
      comebackExercise('seed-cb-ohp', 'Empujar la barra por encima de la cabeza (hombros)', 'overhead'),
      comebackExercise('seed-cb-curl', 'Bíceps con mancuernas (doblar los codos)', 'curl'),
      comebackExercise('seed-cb-crunch', 'Abdominales tumbado (elevar el tronco)', 'crunch'),
    ],
  },
  {
    id: 'seed-comeback-b',
    name: 'Vuelta B · cuerpo completo',
    weekday: 5,
    optional: true,
    exercises: [
      comebackExercise('seed-cb-leg-press', 'Prensa de piernas', 'legPress'),
      comebackExercise('seed-cb-row', 'Remo inclinado con barra', 'row'),
      comebackExercise('seed-cb-incline', 'Press de pecho inclinado con mancuernas', 'bench'),
      comebackExercise('seed-cb-lateral', 'Separar los brazos hacia los lados con mancuernas', 'lateralRaise'),
      comebackExercise('seed-cb-triceps', 'Empujar la polea hacia abajo (tríceps)', 'tricepsExt'),
      comebackExercise('seed-cb-hammer', 'Bíceps con mancuernas (palmas enfrentadas)', 'curl'),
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
