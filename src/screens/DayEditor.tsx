import { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  Clock3,
  Dumbbell,
  Plus,
  Timer,
  Trash2,
} from 'lucide-react'
import type { Exercise, RoutineDay } from '../types'
import { useStore } from '../store'
import { formatClock, WEEKDAYS } from '../lib/dates'
import { guessExerciseIcon } from '../lib/exerciseIcons'
import { uid } from '../lib/id'
import { dayTotalSets } from '../lib/stats'
import { ExerciseIcon } from '../components/ExerciseIcon'
import { ConfirmDialog } from '../components/Sheet'
import { Segmented, Stepper } from '../components/ui'

interface DayEditorProps {
  day: RoutineDay
  isNew: boolean
  exerciseNames: string[]
  onClose: () => void
  onSave: (day: RoutineDay) => void
  onDelete: (id: string) => void
}

export function DayEditor({ day, isNew, exerciseNames, onClose, onSave, onDelete }: DayEditorProps) {
  const { data } = useStore()
  const [draft, setDraft] = useState<RoutineDay>(() => structuredClone(day))
  const [original] = useState(() => JSON.stringify(day))
  const [error, setError] = useState('')
  const [confirmClose, setConfirmClose] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [exerciseEditor, setExerciseEditor] = useState<{
    exercise: Exercise
    index: number | null
  } | null>(null)

  const dirty = JSON.stringify(draft) !== original

  const requestClose = () => {
    if (dirty) setConfirmClose(true)
    else onClose()
  }

  const save = () => {
    if (!draft.name.trim()) {
      setError('Escribe un nombre para el día.')
      return
    }
    onSave({
      ...draft,
      name: draft.name.trim(),
      exercises: draft.exercises.map((exercise) => ({
        ...exercise,
        name: exercise.name.trim(),
        icon: exercise.icon ?? guessExerciseIcon(exercise.name),
      })),
    })
  }

  const move = (index: number, direction: -1 | 1) => {
    const next = [...draft.exercises]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setDraft((current) => ({ ...current, exercises: next }))
  }

  const blankExercise = (): Exercise => ({
    id: uid(),
    name: '',
    kind: 'weight',
    sets: 3,
    reps: 10,
    seconds: 45,
    rest: data.settings.defaultRest,
  })

  return (
    <div className="editor-overlay">
      <header className="editor-header">
        <button className="icon-btn" onClick={requestClose} aria-label="Cerrar">
          <ChevronLeft size={22} />
        </button>
        <div className="editor-title">
          <span className="eyebrow">{isNew ? 'Nuevo día' : 'Editar día'}</span>
          <h1>{draft.name || 'Sin nombre'}</h1>
        </div>
        <button className="btn btn-soft btn-sm" onClick={save}>
          <Check size={16} /> Guardar
        </button>
      </header>

      <div className="editor-body">
        <section className="form-section">
          <label className="field">
            <span className="field-label">Nombre del día</span>
            <input
              type="text"
              value={draft.name}
              placeholder="Ej.: Pecho y brazos, Piernas, Cuerpo completo"
              onChange={(event) => {
                setError('')
                setDraft((current) => ({ ...current, name: event.target.value }))
              }}
            />
          </label>
          {error && <p className="form-error">{error}</p>}

          <div className="form-block">
            <span className="field-label">Día de la semana</span>
            <div className="weekday-picker">
              {WEEKDAYS.map((weekday) => (
                <button
                  key={weekday.iso}
                  type="button"
                  className={draft.weekday === weekday.iso ? 'active' : ''}
                  onClick={() => setDraft((current) => ({ ...current, weekday: weekday.iso }))}
                  aria-label={weekday.label}
                  aria-pressed={draft.weekday === weekday.iso}
                >
                  <span>{weekday.short}</span>
                  <em>{weekday.label.slice(0, 3)}</em>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(draft.optional)}
            className={`toggle-row ${draft.optional ? 'active' : ''}`}
            onClick={() =>
              setDraft((current) => ({
                ...current,
                optional: current.optional ? undefined : true,
              }))
            }
          >
            <span className="toggle-text">
              <strong>Plan de vuelta</strong>
              <span>Opcional · no cuenta para la meta semanal</span>
            </span>
            <span className="toggle-switch" aria-hidden="true">
              <span />
            </span>
          </button>
        </section>

        <section className="form-section">
          <div className="form-section-head">
            <div>
              <h2>Ejercicios</h2>
              <p>
                {draft.exercises.length} ejercicios · {dayTotalSets(draft)} series
              </p>
            </div>
            <button
              className="btn btn-soft btn-sm"
              onClick={() => setExerciseEditor({ exercise: blankExercise(), index: null })}
            >
              <Plus size={15} /> Agregar
            </button>
          </div>

          <div className="day-exercise-list">
            {draft.exercises.map((exercise, index) => (
              <div className="day-exercise" key={exercise.id}>
                <button
                  className="day-exercise-main"
                  onClick={() => setExerciseEditor({ exercise: structuredClone(exercise), index })}
                >
                  <ExerciseIcon icon={exercise.icon} name={exercise.name} size="sm" />
                  <span className="day-exercise-info">
                    <strong>{exercise.name}</strong>
                    <span>
                      {exercise.sets} ×{' '}
                      {exercise.kind === 'weight'
                        ? `${exercise.reps} rep.`
                        : `${exercise.seconds} seg`}{' '}
                      · <Clock3 size={11} /> {formatClock(exercise.rest)}
                    </span>
                  </span>
                  <span className={`kind-badge kind-${exercise.kind}`}>
                    {exercise.kind === 'weight' ? (
                      <>
                        <Dumbbell size={11} /> Peso
                      </>
                    ) : (
                      <>
                        <Timer size={11} /> Tiempo
                      </>
                    )}
                  </span>
                </button>
                <div className="day-exercise-actions">
                  <button
                    className="tiny-btn"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Mover ${exercise.name} arriba`}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    className="tiny-btn"
                    onClick={() => move(index, 1)}
                    disabled={index === draft.exercises.length - 1}
                    aria-label={`Mover ${exercise.name} abajo`}
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>
              </div>
            ))}

            {draft.exercises.length === 0 && (
              <button
                className="add-exercise-empty"
                onClick={() => setExerciseEditor({ exercise: blankExercise(), index: null })}
              >
                <Plus size={20} />
                <span>
                  <strong>Agregar el primer ejercicio</strong>
                  <span>Peso o por tiempo</span>
                </span>
              </button>
            )}
          </div>

          {draft.exercises.length > 0 && (
            <button
              className="add-exercise-row"
              onClick={() => setExerciseEditor({ exercise: blankExercise(), index: null })}
            >
              <Plus size={17} /> Agregar ejercicio
            </button>
          )}
        </section>

        <p className="routine-footnote">
          Selecciona un ejercicio para cambiar las series, las repeticiones, el tiempo o el descanso.
        </p>

        {!isNew && (
          <button className="btn btn-ghost btn-danger-text delete-day" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={17} /> Eliminar día
          </button>
        )}
      </div>

      {exerciseEditor && (
        <ExerciseEditor
          exercise={exerciseEditor.exercise}
          isNew={exerciseEditor.index === null}
          exerciseNames={exerciseNames}
          onClose={() => setExerciseEditor(null)}
          onDelete={
            exerciseEditor.index === null
              ? undefined
              : () => {
                  const index = exerciseEditor.index
                  setDraft((current) => ({
                    ...current,
                    exercises: current.exercises.filter((_, itemIndex) => itemIndex !== index),
                  }))
                  setExerciseEditor(null)
                }
          }
          onSave={(exercise) => {
            setDraft((current) => {
              const exercises = [...current.exercises]
              if (exerciseEditor.index === null) exercises.push(exercise)
              else exercises[exerciseEditor.index] = exercise
              return { ...current, exercises }
            })
            setExerciseEditor(null)
          }}
        />
      )}

      <ConfirmDialog
        open={confirmClose}
        title="Descartar cambios"
        message="Si sales ahora se perderán los cambios de este día."
        confirmLabel="Descartar"
        danger
        onCancel={() => setConfirmClose(false)}
        onConfirm={() => {
          setConfirmClose(false)
          onClose()
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        title={`Eliminar ${draft.name || 'este día'}`}
        message="Se va a quitar de la rutina. Las sesiones y el historial ya registrados se conservan."
        confirmLabel="Eliminar día"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false)
          onDelete(draft.id)
        }}
      />
    </div>
  )
}

interface ExerciseEditorProps {
  exercise: Exercise
  isNew: boolean
  exerciseNames: string[]
  onClose: () => void
  onSave: (exercise: Exercise) => void
  onDelete?: () => void
}

function ExerciseEditor({
  exercise,
  isNew,
  exerciseNames,
  onClose,
  onSave,
  onDelete,
}: ExerciseEditorProps) {
  const [draft, setDraft] = useState<Exercise>(() => structuredClone(exercise))
  const [original] = useState(() => JSON.stringify(exercise))
  const [error, setError] = useState('')
  const [confirmClose, setConfirmClose] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const dirty = JSON.stringify(draft) !== original

  const requestClose = () => {
    if (dirty) setConfirmClose(true)
    else onClose()
  }

  const save = () => {
    if (!draft.name.trim()) {
      setError('Escribe un nombre para el ejercicio.')
      return
    }
    const name = draft.name.trim()
    onSave({ ...draft, name, icon: draft.icon ?? guessExerciseIcon(name) })
  }

  const restPresets = [60, 90, 120, 150]

  return (
    <div className="editor-overlay editor-overlay-top">
      <header className="editor-header">
        <button className="icon-btn" onClick={requestClose} aria-label="Cerrar">
          <ChevronLeft size={22} />
        </button>
        <div className="editor-title">
          <span className="eyebrow">{isNew ? 'Nuevo ejercicio' : 'Editar ejercicio'}</span>
          <h1>{draft.name || 'Sin nombre'}</h1>
        </div>
        <button className="btn btn-soft btn-sm" onClick={save}>
          <Check size={16} /> Guardar
        </button>
      </header>

      <div className="editor-body">
        <section className="form-section">
          <label className="field">
            <span className="field-label">Nombre</span>
            <input
              type="text"
              value={draft.name}
              placeholder="Ej.: Press de pecho tumbado con barra"
              list="exercise-name-options"
              onChange={(event) => {
                setError('')
                setDraft((current) => ({ ...current, name: event.target.value }))
              }}
            />
            <datalist id="exercise-name-options">
              {exerciseNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </label>
          {error && <p className="form-error">{error}</p>}

          <div className="form-block">
            <span className="field-label">Tipo de medición</span>
            <Segmented
              value={draft.kind}
              ariaLabel="Tipo de medición"
              options={[
                { value: 'weight', label: 'Peso y repeticiones', icon: <Dumbbell size={16} /> },
                { value: 'time', label: 'Por tiempo', icon: <Timer size={16} /> },
              ]}
              onChange={(kind) =>
                setDraft((current) => ({
                  ...current,
                  kind,
                  reps: kind === 'weight' && current.reps <= 0 ? 10 : current.reps,
                  seconds: kind === 'time' && current.seconds <= 0 ? 45 : current.seconds,
                }))
              }
            />
            <p className="field-help">
              {draft.kind === 'weight'
                ? 'Anota el peso y las repeticiones. La aplicación te sugerirá subir el peso cuando completes todas las series.'
                : 'Anota los segundos de cada serie (por ejemplo, al mantener una plancha).'}
            </p>
          </div>
        </section>

        <section className="form-section">
          <h2>Series y objetivo</h2>
          <div className="stepper-grid">
            <Stepper
              label="Series"
              value={draft.sets}
              min={1}
              max={12}
              onChange={(sets) => setDraft((current) => ({ ...current, sets }))}
            />
            {draft.kind === 'weight' ? (
              <Stepper
                label="Repeticiones por serie"
                value={draft.reps}
                min={1}
                max={60}
                onChange={(reps) => setDraft((current) => ({ ...current, reps }))}
              />
            ) : (
              <Stepper
                label="Segundos por serie"
                value={draft.seconds}
                min={5}
                max={600}
                step={5}
                suffix="s"
                onChange={(seconds) => setDraft((current) => ({ ...current, seconds }))}
              />
            )}
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-head">
            <div>
              <h2>Descanso entre series</h2>
              <p>Arranca solo al completar una serie.</p>
            </div>
            <span className="rest-preview">{formatClock(draft.rest)}</span>
          </div>
          <Stepper
            value={draft.rest}
            min={0}
            max={600}
            step={15}
            suffix="s"
            onChange={(rest) => setDraft((current) => ({ ...current, rest }))}
          />
          <div className="preset-row">
            {restPresets.map((seconds) => (
              <button
                key={seconds}
                type="button"
                className={`preset-chip ${draft.rest === seconds ? 'active' : ''}`}
                onClick={() => setDraft((current) => ({ ...current, rest: seconds }))}
              >
                {formatClock(seconds)}
              </button>
            ))}
          </div>
        </section>

        {onDelete && (
          <button className="btn btn-ghost btn-danger-text" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={17} /> Eliminar ejercicio
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmClose}
        title="Descartar cambios"
        message="Si sales ahora se perderán los cambios de este ejercicio."
        confirmLabel="Descartar"
        danger
        onCancel={() => setConfirmClose(false)}
        onConfirm={() => {
          setConfirmClose(false)
          onClose()
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Eliminar ejercicio"
        message={`Se va a quitar "${draft.name || 'este ejercicio'}" del día.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false)
          onDelete?.()
        }}
      />
    </div>
  )
}
