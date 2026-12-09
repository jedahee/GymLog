import { useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Pencil,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react'
import type { RoutineDay } from '../types'
import { useStore } from '../store'
import { navigate } from '../lib/router'
import { todayKey, weekdayLabel } from '../lib/dates'
import { dayTotalSets, estimatedMinutes } from '../lib/stats'
import { ConfirmDialog } from '../components/Sheet'
import { ExerciseIcon } from '../components/ExerciseIcon'
import { EmptyState, PageHeader } from '../components/ui'
import { DayEditor } from './DayEditor'

export function RoutineScreen() {
  const { data, saveDay, deleteDay, activeSession, startSession } = useStore()
  const [editor, setEditor] = useState<{ day: RoutineDay; isNew: boolean } | null>(null)
  const [pendingStart, setPendingStart] = useState<RoutineDay | null>(null)

  const days = useMemo(
    () =>
      [...data.days].sort(
        (a, b) =>
          Number(Boolean(a.optional)) - Number(Boolean(b.optional)) ||
          a.weekday - b.weekday ||
          a.name.localeCompare(b.name),
      ),
    [data.days],
  )
  const mainDayCount = days.filter((day) => !day.optional).length
  const optionalDayCount = days.filter((day) => day.optional).length
  const exerciseNames = useMemo(
    () => [...new Set(data.days.flatMap((day) => day.exercises.map((exercise) => exercise.name)))],
    [data.days],
  )

  const openNew = () => {
    const used = new Set(data.days.map((day) => day.weekday))
    const weekday = [1, 2, 3, 4, 5, 6, 7].find((value) => !used.has(value)) ?? 1
    setEditor({
      day: { id: '', name: '', weekday, exercises: [] },
      isNew: true,
    })
  }

  const startDay = (day: RoutineDay) => {
    if (day.exercises.length === 0) return
    if (activeSession) {
      setPendingStart(day)
      return
    }
    const id = startSession(day.id, todayKey())
    if (id) navigate(`entrenar/${id}`)
  }

  return (
    <div className="screen routine-screen">
      <PageHeader
        eyebrow="Tu plan"
        title="Rutina"
        subtitle={`${mainDayCount} ${mainDayCount === 1 ? 'día fijo' : 'días fijos'}${
          optionalDayCount > 0
            ? ` · ${optionalDayCount} ${optionalDayCount === 1 ? 'rutina' : 'rutinas'} opcionales de vuelta`
            : ''
        } · selecciona uno para editar`}
        action={
          <button className="btn btn-soft btn-sm" onClick={openNew}>
            <Plus size={16} /> Nuevo
          </button>
        }
      />

      {days.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={26} />}
          title="Crea tu primera rutina"
          text="Añade un día, agrega ejercicios y asígnale un día de la semana."
          action={
            <button className="btn btn-primary" onClick={openNew}>
              <Plus size={17} /> Crear día
            </button>
          }
        />
      ) : (
        <div className="routine-list">
          {days.map((day) => (
            <section className={`routine-card ${day.optional ? 'optional' : ''}`} key={day.id}>
              <div className="routine-card-head">
                <span className={`weekday-badge ${day.optional ? 'optional' : ''}`}>
                  <span>{day.optional ? 'VUELTA' : weekdayLabel(day.weekday).slice(0, 3)}</span>
                </span>
                <button className="routine-card-main" onClick={() => setEditor({ day, isNew: false })}>
                  <strong>{day.name}</strong>
                  <span>
                    {day.exercises.length} ejercicios · {dayTotalSets(day)} series ·{' '}
                    <Clock3 size={12} /> ≈ {estimatedMinutes(day)} min
                  </span>
                </button>
                <button
                  className="icon-btn"
                  onClick={() => setEditor({ day, isNew: false })}
                  aria-label={`Editar ${day.name}`}
                >
                  <Pencil size={17} />
                </button>
              </div>

              <div className="routine-card-exercises">
                {day.exercises.length === 0 ? (
                  <p className="muted">
                    Todavía no hay ejercicios. Selecciona «Editar» para añadirlos.
                  </p>
                ) : (
                  day.exercises.map((exercise) => (
                    <span key={exercise.id} className={`chip kind-${exercise.kind}`}>
                      <ExerciseIcon icon={exercise.icon} name={exercise.name} size="xs" />
                      {exercise.kind === 'time' && <Clock3 size={11} />}
                      {exercise.name}
                      <em>
                        {exercise.kind === 'weight'
                          ? `${exercise.sets}×${exercise.reps} rep.`
                          : `${exercise.sets}×${exercise.seconds}s`}
                      </em>
                    </span>
                  ))
                )}
              </div>

              <div className="routine-card-foot">
                <span className={`routine-cue ${day.optional ? 'optional' : ''}`}>
                  {day.optional ? (
                    <>
                      <RotateCcw size={14} /> Regreso · {weekdayLabel(day.weekday)}
                    </>
                  ) : (
                    <>
                      <Flame size={14} /> {weekdayLabel(day.weekday)}
                    </>
                  )}
                </span>
                <div className="routine-card-actions">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setEditor({ day, isNew: false })}
                  >
                    Editar <ChevronRight size={15} />
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => startDay(day)}
                    disabled={day.exercises.length === 0}
                  >
                    <Play size={15} fill="currentColor" /> Empezar
                  </button>
                </div>
              </div>
            </section>
          ))}

          <button className="add-day-card" onClick={openNew}>
            <span className="add-day-icon">
              <Plus size={22} />
            </span>
            <span>
              <strong>Agregar otro día</strong>
              <span>Añade una rutina a tu semana</span>
            </span>
            <Dumbbell size={20} className="muted" />
          </button>

          <p className="routine-footnote">
            Los días de vuelta son opcionales: puedes empezar estas rutinas cualquier día y no
            cuentan para el objetivo semanal. Los cambios se aplican a las próximas sesiones; el
            historial y los récords anteriores se conservan.
          </p>
        </div>
      )}

      {editor && (
        <DayEditor
          day={editor.day}
          isNew={editor.isNew}
          exerciseNames={exerciseNames}
          onClose={() => setEditor(null)}
          onSave={(day) => {
            saveDay(day)
            setEditor(null)
          }}
          onDelete={(id) => {
            deleteDay(id)
            setEditor(null)
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingStart)}
        title="Descartar entrenamiento en curso"
        message={`Hay una sesión sin terminar (${activeSession?.dayName ?? ''}). Si empiezas ${pendingStart?.name ?? 'otra rutina'} se perderán las series marcadas.`}
        confirmLabel="Descartar y empezar"
        danger
        onCancel={() => setPendingStart(null)}
        onConfirm={() => {
          if (!pendingStart) return
          const id = startSession(pendingStart.id, todayKey())
          setPendingStart(null)
          if (id) navigate(`entrenar/${id}`)
        }}
      />
    </div>
  )
}
