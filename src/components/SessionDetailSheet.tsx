import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, Check, Pencil, Trash2 } from 'lucide-react'
import type { SetLog } from '../types'
import { useStore } from '../store'
import {
  formatClock,
  formatDuration,
  formatLong,
  formatNumber,
  formatSeconds,
  formatWeight,
  toNumber,
} from '../lib/dates'
import {
  sessionDurationMs,
  sessionSetsDone,
  sessionTimeSeconds,
  sessionVolume,
} from '../lib/stats'
import { navigate } from '../lib/router'
import { ExerciseIcon } from './ExerciseIcon'
import { ConfirmDialog, Sheet } from './Sheet'

interface SessionDetailSheetProps {
  sessionId: string
  onClose: () => void
  onDelete: (id: string) => void
}

function setLine(kind: 'weight' | 'time', set: SetLog): string {
  if (kind === 'weight') {
    return `${formatWeight(toNumber(set.weight))} × ${set.reps || '—'}`
  }
  return formatSeconds(toNumber(set.seconds))
}

export function SessionDetailSheet({ sessionId, onClose, onDelete }: SessionDetailSheetProps) {
  const { data, updateSessionDate } = useStore()
  const session = data.sessions.find((item) => item.id === sessionId) ?? null
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editingDate, setEditingDate] = useState(false)
  const [dateDraft, setDateDraft] = useState(session?.date ?? '')

  useEffect(() => {
    if (session) setDateDraft(session.date)
  }, [session?.date])

  if (!session) return null

  const setsDone = sessionSetsDone(session)
  const duration = sessionDurationMs(session)
  const volume = sessionVolume(session)
  const time = sessionTimeSeconds(session)

  const saveDate = () => {
    if (dateDraft && /^\d{4}-\d{2}-\d{2}$/.test(dateDraft)) {
      updateSessionDate(session.id, dateDraft)
    }
    setEditingDate(false)
  }

  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={session.dayName}
        subtitle={`${formatLong(session.date)} · ${session.status === 'done' ? 'Completado' : 'En curso'}`}
        footer={
          <div className="sheet-actions">
            {session.status === 'active' ? (
              <button
                className="btn btn-primary btn-wide"
                onClick={() => {
                  onClose()
                  navigate(`entrenar/${session.id}`)
                }}
              >
                Continuar entrenamiento <ArrowRight size={18} />
              </button>
            ) : (
              <button className="btn btn-ghost btn-danger-text" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={17} /> Eliminar sesión
              </button>
            )}
          </div>
        }
      >
        <div className="detail-date-row">
          <div className="detail-date-label">
            <CalendarDays size={15} />
            <div>
              <span>Fecha del entrenamiento</span>
              <strong>{formatLong(session.date)}</strong>
            </div>
          </div>
          {!editingDate ? (
            <button className="btn btn-soft btn-sm" onClick={() => setEditingDate(true)}>
              <Pencil size={14} /> Cambiar
            </button>
          ) : null}
        </div>
        {editingDate && (
          <div className="detail-date-edit">
            <label className="field">
              <span className="field-label">Nueva fecha</span>
              <input
                type="date"
                value={dateDraft}
                onChange={(event) => setDateDraft(event.target.value)}
              />
            </label>
            <div className="detail-date-actions">
              <button className="btn btn-soft btn-sm" onClick={() => { setDateDraft(session.date); setEditingDate(false) }}>
                Cancelar
              </button>
              <button className="btn btn-primary btn-sm" onClick={saveDate} disabled={!dateDraft}>
                <Check size={14} /> Guardar fecha
              </button>
            </div>
          </div>
        )}
        <div className="detail-stats">
          <div>
            <span>Duración</span>
            <strong>{duration ? formatDuration(duration) : '—'}</strong>
          </div>
          <div>
            <span>Series</span>
            <strong>{setsDone}</strong>
          </div>
          <div>
            <span>{time > 0 && volume === 0 ? 'Tiempo' : 'Volumen'}</span>
            <strong>
              {volume > 0
                ? `${formatNumber(volume, 0)} kg`
                : time > 0
                  ? formatClock(time)
                  : '—'}
            </strong>
          </div>
        </div>

        <div className="detail-exercises">
          {session.exercises.map((exercise, exerciseIndex) => (
            <div key={`${exercise.exerciseId}-${exerciseIndex}`} className="detail-exercise">
              <div className="detail-exercise-head">
                <div className="detail-exercise-name">
                  <ExerciseIcon icon={exercise.icon} name={exercise.name} size="md" />
                  <span>
                    <strong>{exercise.name}</strong>
                    <span>
                      {exercise.targetSets} series
                      {exercise.kind === 'weight'
                        ? ` × ${exercise.targetReps} rep.`
                        : ` × ${exercise.targetSeconds} s`}
                    </span>
                  </span>
                </div>
                <span className={`kind-badge kind-${exercise.kind}`}>
                  {exercise.kind === 'weight' ? 'Peso' : 'Tiempo'}
                </span>
              </div>
              <div className="detail-sets">
                {exercise.sets.map((set, setIndex) => (
                  <span
                    key={setIndex}
                    className={`detail-set ${set.done ? 'is-done' : ''}`}
                    title={set.done ? 'Serie completada' : 'Serie sin completar'}
                  >
                    <span className="detail-set-index" aria-hidden="true">
                      {set.done ? <Check size={12} strokeWidth={2.5} /> : <span className="detail-set-dot" />}
                    </span>
                    <span className="detail-set-text">{setLine(exercise.kind, set)}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {setsDone === 0 && (
          <p className="sheet-hint">
            Esta sesión se marcó como entrenada pero no tiene series completadas.
          </p>
        )}
      </Sheet>

      <ConfirmDialog
        open={confirmDelete}
        title="Eliminar sesión"
        message={`Se va a eliminar el entrenamiento de ${session.dayName} del ${formatLong(session.date)}. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false)
          onDelete(session.id)
          onClose()
        }}
      />
    </>
  )
}
