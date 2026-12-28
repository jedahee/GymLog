import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Clock3,
  Dumbbell,
  History,
  RotateCcw,
  SkipForward,
  Timer,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import type { WorkoutSession } from '../types'
import { useStore } from '../store'
import { navigate } from '../lib/router'
import {
  formatClock,
  formatDuration,
  formatLong,
  formatNumber,
  formatSeconds,
  formatShort,
  formatStopwatch,
  formatWeight,
} from '../lib/dates'
import {
  findLastExercise,
  getSuggestion,
  performanceText,
  sessionDurationMs,
  sessionPRs,
  sessionSetsDone,
  sessionTimeSeconds,
  sessionTotalSets,
  sessionVolume,
} from '../lib/stats'
import { playRestDoneSound, vibrate } from '../lib/sound'
import { ConfirmDialog } from '../components/Sheet'
import { ExerciseIcon } from '../components/ExerciseIcon'
import { StatTile } from '../components/ui'

interface RestState {
  total: number
  remaining: number
  running: boolean
}

function useRestTimer() {
  const [rest, setRest] = useState<RestState | null>(null)

  useEffect(() => {
    if (!rest?.running) return
    const interval = window.setInterval(() => {
      setRest((current) => {
        if (!current || !current.running) return current
        const remaining = Math.max(0, current.remaining - 1)
        return { ...current, remaining, running: remaining > 0 }
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [rest?.running])

  useEffect(() => {
    if (rest && rest.remaining === 0 && !rest.running && rest.total > 0) {
      vibrate([180, 90, 180])
      playRestDoneSound()
    }
  }, [rest])

  return {
    rest,
    start: (seconds: number) => {
      if (seconds > 0) setRest({ total: seconds, remaining: seconds, running: true })
    },
    add: (seconds: number) =>
      setRest((current) =>
        current
          ? {
              total: Math.max(current.total, current.remaining + seconds),
              remaining: current.remaining + seconds,
              running: true,
            }
          : current,
      ),
    skip: () => setRest(null),
  }
}

export function SessionScreen({ id }: { id: string }) {
  const { data, updateSet, setAllSetValues, finishSession, discardSession, updateSessionDate } = useStore()
  const session = data.sessions.find((item) => item.id === id) ?? null
  const isActive = session?.status === 'active'
  const [now, setNow] = useState(() => Date.now())
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [editingDate, setEditingDate] = useState(false)
  const [applied, setApplied] = useState<Set<number>>(new Set())
  const restTimer = useRestTimer()

  useEffect(() => {
    if (!isActive) return
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [isActive])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [session?.status])

  const lastInfo = useMemo(
    () =>
      session
        ? session.exercises.map((exercise) =>
            findLastExercise(
              data.sessions,
              { id: exercise.exerciseId, name: exercise.name },
              session.id,
            ),
          )
        : [],
    [session, data.sessions],
  )

  if (!session) {
    return (
      <div className="screen not-found">
        <div className="empty-state">
          <div className="empty-icon">
            <Dumbbell size={26} />
          </div>
          <h2>No encontramos esa sesión</h2>
          <p>Puede que se haya eliminado o que el enlace esté incompleto.</p>
          <button className="btn btn-primary" onClick={() => navigate('inicio')}>
            Volver al inicio
          </button>
        </div>
      </div>
    )
  }

  if (session.status === 'done') {
    return <CompletedSession session={session} />
  }

  const totalSets = sessionTotalSets(session)
  const doneSets = sessionSetsDone(session)
  const progress = totalSets > 0 ? (doneSets / totalSets) * 100 : 0
  const elapsed = Math.max(0, now - session.createdAt)
  const rest = restTimer.rest

  return (
    <div className={`screen session-screen ${rest ? 'has-rest' : ''}`}>
      <header className="session-header">
        <button className="icon-btn" onClick={() => navigate('inicio')} aria-label="Volver al inicio">
          <ArrowLeft size={22} />
        </button>
        <div className="session-header-main">
          <span className="eyebrow">
            <span className="status-dot" /> En curso
          </span>
          <h1>{session.dayName}</h1>
          <p className="session-date-line">
            {!editingDate ? (
              <button className="session-date-btn" onClick={() => setEditingDate(true)} title="Cambiar fecha">
                {formatLong(session.date)}
              </button>
            ) : (
              <input
                className="session-date-input"
                type="date"
                value={session.date}
                onChange={(event) => {
                  if (event.target.value) updateSessionDate(session.id, event.target.value)
                  setEditingDate(false)
                }}
                onBlur={() => setEditingDate(false)}
                autoFocus
              />
            )}
            <span> · </span>
            <span className="live-time">{formatStopwatch(elapsed / 1000)}</span>
          </p>
        </div>
        <button
          className="icon-btn"
          onClick={() => setConfirmDiscard(true)}
          aria-label="Descartar entrenamiento"
        >
          <Trash2 size={20} />
        </button>
      </header>

      <div className="progress-card">
        <div className="progress-card-head">
          <span>Progreso de hoy</span>
          <strong>
            {doneSets}/{totalSets} series
          </strong>
        </div>
        <div className="progress-track" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="progress-hint">
          <Check size={13} /> Toca el círculo al terminar una serie. El descanso empieza solo.
        </p>
      </div>

      <div className="exercise-list">
        {session.exercises.map((exercise, exerciseIndex) => {
          const last = lastInfo[exerciseIndex]
          const suggestion = getSuggestion(exercise, last?.exercise ?? null, data.settings)
          const lastText = last ? performanceText(last.exercise) : null
          const wasApplied = applied.has(exerciseIndex)
          return (
            <section className="exercise-card" key={`${exercise.exerciseId}-${exerciseIndex}`}>
              <header className="exercise-head">
                <span className="exercise-number">{exerciseIndex + 1}</span>
                <ExerciseIcon icon={exercise.icon} name={exercise.name} size="md" />
                <div className="exercise-title">
                  <h2>{exercise.name}</h2>
                  <p>
                    {exercise.targetSets} ×{' '}
                    {exercise.kind === 'weight'
                      ? `${exercise.targetReps} rep.`
                      : `${exercise.targetSeconds} s`}{' '}
                    · <Clock3 size={12} /> {formatClock(exercise.rest)}
                  </p>
                </div>
                <span className={`kind-badge kind-${exercise.kind}`}>
                  {exercise.kind === 'weight' ? 'Peso' : 'Tiempo'}
                </span>
              </header>

              {(lastText || suggestion) && (
                <div className="exercise-hints">
                  {lastText && (
                    <p className="last-time">
                      <RotateCcw size={13} /> Última vez: <strong>{lastText}</strong>
                      {last && <span> · {formatShort(last.session.date)}</span>}
                    </p>
                  )}
                  {suggestion && (
                    <button
                      className={`suggestion-chip ${wasApplied ? 'is-applied' : ''}`}
                      onClick={() => {
                        if (exercise.kind === 'weight' && suggestion.weight) {
                          setAllSetValues(session.id, exerciseIndex, { weight: suggestion.weight })
                        }
                        if (exercise.kind === 'time' && suggestion.seconds) {
                          setAllSetValues(session.id, exerciseIndex, { seconds: suggestion.seconds })
                        }
                        setApplied((current) => new Set(current).add(exerciseIndex))
                      }}
                    >
                      {wasApplied ? <Check size={14} /> : <TrendingUp size={14} />}
                      {wasApplied ? 'Sugerencia aplicada' : suggestion.label}
                    </button>
                  )}
                </div>
              )}

              <div className="set-list">
                {exercise.sets.map((set, setIndex) => (
                  <div
                    className={`set-row ${set.done ? 'is-done' : ''}`}
                    key={setIndex}
                  >
                    <span className="set-number">{setIndex + 1}</span>
                    {exercise.kind === 'weight' ? (
                      <div className="set-inputs">
                        <label className="input-wrap">
                          <input
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            value={set.weight}
                            placeholder="0"
                            aria-label={`Peso serie ${setIndex + 1}`}
                            onChange={(event) =>
                              updateSet(session.id, exerciseIndex, setIndex, {
                                weight: event.target.value,
                              })
                            }
                          />
                          <span>kg</span>
                        </label>
                        <span className="times">×</span>
                        <label className="input-wrap">
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={set.reps}
                            placeholder="0"
                            aria-label={`Repeticiones serie ${setIndex + 1}`}
                            onChange={(event) =>
                              updateSet(session.id, exerciseIndex, setIndex, {
                                reps: event.target.value,
                              })
                            }
                          />
                          <span>rep.</span>
                        </label>
                      </div>
                    ) : (
                      <div className="set-inputs">
                        <label className="input-wrap single">
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={set.seconds}
                            placeholder="0"
                            aria-label={`Segundos serie ${setIndex + 1}`}
                            onChange={(event) =>
                              updateSet(session.id, exerciseIndex, setIndex, {
                                seconds: event.target.value,
                              })
                            }
                          />
                          <span>seg</span>
                        </label>
                      </div>
                    )}
                    <button
                      className="set-check"
                      aria-label={
                        set.done
                          ? `Desmarcar serie ${setIndex + 1} de ${exercise.name}`
                          : `Completar serie ${setIndex + 1} de ${exercise.name}`
                      }
                      aria-pressed={set.done}
                      onClick={() => {
                        const next = !set.done
                        updateSet(session.id, exerciseIndex, setIndex, { done: next })
                        if (next) {
                          vibrate(12)
                          restTimer.start(exercise.rest)
                        }
                      }}
                    >
                      {set.done && <Check size={17} strokeWidth={3} />}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <div className="session-actions">
        <button
          className="btn btn-primary btn-wide"
          disabled={doneSets === 0}
          onClick={() => setConfirmFinish(true)}
        >
          <Check size={18} /> Finalizar entrenamiento
        </button>
        {doneSets === 0 && <p className="action-hint">Marca al menos una serie para cerrar la sesión.</p>}
        <button className="btn btn-ghost" onClick={() => setConfirmDiscard(true)}>
          Descartar sesión
        </button>
      </div>

      {rest && (
        <div className="rest-bar" role="status" aria-live="polite">
          <div className="rest-bar-main">
            <span className="rest-icon">
              <Timer size={18} />
            </span>
            <div>
              <span>{rest.running ? 'Descanso' : 'Descanso terminado'}</span>
              <strong>{formatClock(rest.remaining)}</strong>
            </div>
          </div>
          <div className="rest-actions">
            {rest.running ? (
              <>
                <button className="rest-btn" onClick={() => restTimer.add(15)}>
                  +15 s
                </button>
                <button className="rest-btn ghost" onClick={restTimer.skip}>
                  <SkipForward size={14} /> Saltar
                </button>
              </>
            ) : (
              <button className="rest-btn" onClick={restTimer.skip}>
                Cerrar
              </button>
            )}
          </div>
          <div className="rest-progress" aria-hidden="true">
            <span style={{ width: `${(rest.remaining / Math.max(1, rest.total)) * 100}%` }} />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmFinish}
        title="Finalizar entrenamiento"
        message={`Vas a terminar ${session.dayName} con ${doneSets} de ${totalSets} series completadas.`}
        confirmLabel="Finalizar"
        onCancel={() => setConfirmFinish(false)}
        onConfirm={() => {
          setConfirmFinish(false)
          restTimer.skip()
          finishSession(session.id)
          vibrate([30, 50, 30])
        }}
      />

      <ConfirmDialog
        open={confirmDiscard}
        title="Descartar sesión"
        message="Se perderán las series marcadas de este entrenamiento. ¿Quieres continuar?"
        confirmLabel="Descartar"
        danger
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false)
          restTimer.skip()
          discardSession(session.id)
          navigate('inicio')
        }}
      />
    </div>
  )
}

function CompletedSession({ session }: { session: WorkoutSession }) {
  const { data } = useStore()
  const setsDone = sessionSetsDone(session)
  const totalSets = sessionTotalSets(session)
  const duration = sessionDurationMs(session)
  const volume = sessionVolume(session)
  const time = sessionTimeSeconds(session)
  const prs = useMemo(() => sessionPRs(session, data.sessions), [session, data.sessions])

  return (
    <div className="screen completed-screen">
      <div className="completion-hero">
        <span className="completion-check">
          <Check size={34} strokeWidth={3} />
        </span>
        <span className="eyebrow">Sesión completada</span>
        <h1>{session.dayName}</h1>
        <p>{formatLong(session.date)}</p>
      </div>

      <div className="stat-grid">
        <StatTile label="Duración" value={duration ? formatDuration(duration) : '—'} />
        <StatTile label="Series" value={`${setsDone}/${totalSets}`} />
        <StatTile
          label="Volumen"
          value={volume > 0 ? `${formatNumber(volume, 0)} kg` : '—'}
        />
        <StatTile
          label="Tiempo"
          value={time > 0 ? formatClock(time) : '—'}
        />
      </div>

      {prs.length > 0 && (
        <div className="pr-card">
          <div className="pr-card-head">
            <Trophy size={18} /> Nuevos récords
          </div>
          <div className="pr-list">
            {prs.map((pr) => (
              <div className="pr-item" key={pr.name}>
                <div>
                  <strong>{pr.name}</strong>
                  <span>{pr.previous > 0 ? `antes ${pr.kind === 'weight' ? formatWeight(pr.previous) : formatSeconds(pr.previous)}` : 'primer registro'}</span>
                </div>
                <strong className="pr-value">
                  {pr.kind === 'weight' ? formatWeight(pr.value) : formatSeconds(pr.value)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <section className="card">
        <div className="card-title-row">
          <h2>Resumen de ejercicios</h2>
          <span className="muted">{formatShort(session.date)}</span>
        </div>
        <div className="completed-exercises">
          {session.exercises.map((exercise, index) => {
            const text = performanceText(exercise)
            return (
              <div className="completed-exercise" key={`${exercise.exerciseId}-${index}`}>
                <div className="completed-exercise-name">
                  <ExerciseIcon icon={exercise.icon} name={exercise.name} size="sm" />
                  <span>
                    <strong>{exercise.name}</strong>
                    <span>
                      {exercise.kind === 'weight'
                        ? `${exercise.targetSets} × ${exercise.targetReps} repeticiones`
                        : `${exercise.targetSets} × ${exercise.targetSeconds} s`}
                    </span>
                  </span>
                </div>
                <span className="completed-exercise-value">{text ?? 'Sin series'}</span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="completion-actions">
        <button className="btn btn-primary btn-wide" onClick={() => navigate('inicio')}>
          Volver al inicio
        </button>
        <button className="btn btn-ghost" onClick={() => navigate('progreso')}>
          <TrendingUp size={17} /> Ver progreso
        </button>
        <button className="btn btn-ghost" onClick={() => navigate('historial')}>
          <History size={17} /> Ver historial
        </button>
      </div>

      <p className="completion-footnote">
        <Dumbbell size={13} /> Todo guardado en este dispositivo.
      </p>
    </div>
  )
}
