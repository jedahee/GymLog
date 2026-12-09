import { useState } from 'react'
import { ArrowRight, Check, Trash2, X } from 'lucide-react'
import type { SetLog, WorkoutSession } from '../types'
import {
  formatClock,
  formatDuration,
  formatNumber,
  formatSeconds,
  formatShort,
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
  session: WorkoutSession
  onClose: () => void
  onDelete: (id: string) => void
}

function setLine(kind: 'weight' | 'time', set: SetLog): string {
  if (kind === 'weight') {
    return `${formatWeight(toNumber(set.weight))} × ${set.reps || '—'}`
  }
  return formatSeconds(toNumber(set.seconds))
}

export function SessionDetailSheet({ session, onClose, onDelete }: SessionDetailSheetProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const setsDone = sessionSetsDone(session)
  const duration = sessionDurationMs(session)
  const volume = sessionVolume(session)
  const time = sessionTimeSeconds(session)

  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={session.dayName}
        subtitle={`${formatShort(session.date)} · ${session.status === 'done' ? 'Completado' : 'En curso'}`}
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
                  <ExerciseIcon icon={exercise.icon} name={exercise.name} size="sm" />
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
                    <span className="detail-set-index">
                      {set.done ? <Check size={11} /> : <X size={11} />}
                    </span>
                    {setLine(exercise.kind, set)}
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
        message={`Se va a eliminar el entrenamiento de ${session.dayName} del ${formatShort(session.date)}. Esta acción no se puede deshacer.`}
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
