import { useMemo, useState } from 'react'
import {
  ArrowRight,
  CalendarPlus,
  Check,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Moon,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
} from 'lucide-react'
import type { RoutineDay } from '../types'
import { useStore } from '../store'
import { navigate } from '../lib/router'
import {
  addDays,
  formatDuration,
  formatLong,
  formatShort,
  isoWeekday,
  todayKey,
  weekdayLabel,
} from '../lib/dates'
import {
  dayTotalSets,
  doneSessions,
  estimatedMinutes,
  sessionDurationMs,
  sessionSetsDone,
  sessionTotalSets,
  sortSessionsDesc,
  weekAttendance,
} from '../lib/stats'
import { WeekDayCaption, WeekStrip } from '../components/WeekStrip'
import { StartWorkoutSheet } from '../components/StartWorkoutSheet'
import { SessionDetailSheet } from '../components/SessionDetailSheet'
import { ExerciseIcon } from '../components/ExerciseIcon'
import { ConfirmDialog } from '../components/Sheet'

export function HomeScreen() {
  const { data, activeSession, startSession, deleteSession } = useStore()
  const [selectedDate, setSelectedDate] = useState(todayKey())
  const [startSheet, setStartSheet] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [pendingStart, setPendingStart] = useState<RoutineDay | null>(null)

  const today = todayKey()
  const attendance = useMemo(() => weekAttendance(data, today), [data, today])
  const todaysDays = useMemo(
    () =>
      [...data.days]
        .filter((day) => day.weekday === isoWeekday(today) && !day.optional)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [data.days, today],
  )
  const optionalDays = useMemo(
    () =>
      [...data.days]
        .filter((day) => day.optional)
        .sort((a, b) => a.weekday - b.weekday || a.name.localeCompare(b.name)),
    [data.days],
  )
  const todaySessions = useMemo(
    () => sortSessionsDesc(doneSessions(data.sessions).filter((session) => session.date === today)),
    [data.sessions, today],
  )
  const nextSession = useMemo(() => {
    for (let offset = 1; offset <= 7; offset += 1) {
      const date = addDays(today, offset)
      const day = [...data.days]
        .filter((item) => item.weekday === isoWeekday(date) && !item.optional)
        .sort((a, b) => a.name.localeCompare(b.name))[0]
      if (day) return { date, day }
    }
    return null
  }, [data.days, today])

  const weekSessions = useMemo(
    () =>
      doneSessions(data.sessions).filter((session) => attendance.dates.includes(session.date)),
    [data.sessions, attendance.dates],
  )
  const weekSets = weekSessions.reduce((total, session) => total + sessionSetsDone(session), 0)

  const startRoutine = (day: RoutineDay) => {
    if (activeSession) {
      setPendingStart(day)
      return
    }
    const id = startSession(day.id, today)
    if (id) navigate(`entrenar/${id}`)
  }

  const remainingToday = todaysDays.filter(
    (day) => !todaySessions.some((session) => session.dayId === day.id),
  )
  const completedToday = todaysDays.filter((day) =>
    todaySessions.some((session) => session.dayId === day.id),
  )
  const extraSessions = todaySessions.filter(
    (session) => !todaysDays.some((day) => day.id === session.dayId),
  )

  return (
    <div className="screen home-screen">
      <header className="home-header">
        <div className="home-brand">
          <span className="logo-mark">
            <Dumbbell size={18} strokeWidth={2.5} />
          </span>
          <span>Gym Log</span>
        </div>
        <button
          className="icon-btn"
          onClick={() => navigate('ajustes')}
          aria-label="Ajustes"
        >
          <Settings size={20} />
        </button>
      </header>

      <div className="home-greeting">
        <h1>
          Hola{data.settings.userName ? `, ${data.settings.userName}` : ''}
          <span className="wave">👋</span>
        </h1>
        <p>{formatLong(today)}</p>
      </div>

      <section className="week-card">
        <WeekStrip data={data} selected={selectedDate} onSelect={setSelectedDate} />
        <WeekDayCaption data={data} date={selectedDate} />
        <div className="week-mini-stats">
          <span>
            <Check size={14} /> {weekSets} series esta semana
          </span>
          {attendance.complete && (
            <span className="complete-badge">
              <Sparkles size={13} /> Semana completa
            </span>
          )}
        </div>
      </section>

      {activeSession && (
        <section className="active-session-card">
          <div className="active-session-top">
            <div>
              <span className="eyebrow">
                <span className="status-dot" /> En curso
              </span>
              <h2>{activeSession.dayName}</h2>
              <p>
                {sessionSetsDone(activeSession)}/{sessionTotalSets(activeSession)} series ·{' '}
                {formatShort(activeSession.date)}
              </p>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigate(`entrenar/${activeSession.id}`)}
            >
              Continuar <ArrowRight size={16} />
            </button>
          </div>
          <div className="progress-track small" aria-hidden="true">
            <span
              style={{
                width: `${(sessionSetsDone(activeSession) / Math.max(1, sessionTotalSets(activeSession))) * 100}%`,
              }}
            />
          </div>
        </section>
      )}

      <div className="section-heading">
        <h2>Hoy</h2>
        <span>{formatShort(today)}</span>
      </div>

      {remainingToday.length > 0 ? (
        <div className="today-list">
          {remainingToday.map((day) => (
            <section className="today-card" key={day.id}>
              <div className="today-top">
                <span className="today-label">
                  <Flame size={15} /> Hoy toca
                </span>
                <span className="today-time">
                  <Clock3 size={14} /> ≈ {estimatedMinutes(day)} min
                </span>
              </div>
              <h2>{day.name}</h2>
              <p className="today-meta">
                {day.exercises.length} ejercicios · {dayTotalSets(day)} series ·{' '}
                {weekdayLabel(day.weekday)}
              </p>
              <div className="exercise-chips">
                {day.exercises.map((exercise) => (
                  <span key={exercise.id} className={`chip kind-${exercise.kind}`}>
                    <ExerciseIcon icon={exercise.icon} name={exercise.name} size="xs" />
                    {exercise.name}
                  </span>
                ))}
              </div>
              <button className="btn btn-primary btn-wide" onClick={() => startRoutine(day)}>
                <Play size={17} fill="currentColor" /> Empezar entrenamiento
              </button>
            </section>
          ))}
        </div>
      ) : completedToday.length > 0 ? (
        <div className="today-list">
          {completedToday.map((day) => {
            const session = todaySessions.find((item) => item.dayId === day.id)
            if (!session) return null
            return (
              <button
                className="done-today-card"
                key={day.id}
                onClick={() => setSelectedSessionId(session.id)}
              >
                <span className="done-today-check">
                  <Check size={24} strokeWidth={3} />
                </span>
                <span className="done-today-text">
                  <strong>Hoy entrenaste {day.name}</strong>
                  <span>
                    {sessionSetsDone(session)}/{sessionTotalSets(session)} series
                    {sessionDurationMs(session) > 0 &&
                      ` · ${formatDuration(sessionDurationMs(session))}`}
                  </span>
                </span>
                <ChevronRight size={20} className="muted" />
              </button>
            )
          })}
          {remainingToday.length === 0 && todaysDays.length > 0 && (
            <p className="all-done-note">
              <Check size={14} /> Rutina de hoy completada. Buen trabajo.
            </p>
          )}
        </div>
      ) : (
        <section className="rest-card">
          <span className="rest-icon">
            <Moon size={24} />
          </span>
          <div>
            <h2>Hoy toca descansar</h2>
            {nextSession ? (
              <p>
                Próximo entrenamiento: <strong>{nextSession.day.name}</strong> ·{' '}
                {formatShort(nextSession.date)}
              </p>
            ) : (
              <p>No tienes rutinas programadas todavía.</p>
            )}
          </div>
        </section>
      )}

      {extraSessions.length > 0 && (
        <div className="today-list">
          {extraSessions.map((session) => (
            <button
              className="done-today-card extra"
              key={session.id}
              onClick={() => setSelectedSessionId(session.id)}
            >
              <span className="done-today-check">
                <Check size={22} strokeWidth={3} />
              </span>
              <span className="done-today-text">
                <strong>{session.dayName}</strong>
                <span>
                  {sessionSetsDone(session)} series · sesión extra de hoy
                </span>
              </span>
              <ChevronRight size={20} className="muted" />
            </button>
          ))}
        </div>
      )}

      {optionalDays.length > 0 && (
        <>
          <div className="section-heading comeback-heading">
            <h2>Plan de vuelta</h2>
            <span>Opcional</span>
          </div>
          <section className="comeback-card">
            <div className="comeback-intro">
              <span className="comeback-icon">
                <RotateCcw size={20} />
              </span>
              <div>
                <strong>Volver a entrenar poco a poco</strong>
                <p>Rutinas de cuerpo completo, más suaves (3×12). Puedes empezar cualquier día.</p>
              </div>
            </div>
            <div className="comeback-list">
              {optionalDays.map((day) => (
                <button
                  className="comeback-day"
                  key={day.id}
                  onClick={() => startRoutine(day)}
                  disabled={day.exercises.length === 0}
                >
                  <span className="comeback-day-info">
                    <strong>{day.name}</strong>
                    <span>
                      {day.exercises.length} ejercicios · {dayTotalSets(day)} series · ≈{' '}
                      {estimatedMinutes(day)} min
                    </span>
                  </span>
                  <span className="start-play">
                    <Play size={16} fill="currentColor" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      <div className="section-heading">
        <h2>Atajos</h2>
      </div>
      <div className="quick-grid">
        <button className="quick-card" onClick={() => setStartSheet(true)}>
          <span className="quick-icon">
            <CalendarPlus size={20} />
          </span>
          <span>
            <strong>Registrar otro día</strong>
            <span>Cargar una sesión pasada</span>
          </span>
        </button>
        <button className="quick-card" onClick={() => navigate('rutina')}>
          <span className="quick-icon">
            <Dumbbell size={20} />
          </span>
          <span>
            <strong>Editar rutina</strong>
            <span>Ajustar días y ejercicios</span>
          </span>
        </button>
      </div>

      <StartWorkoutSheet open={startSheet} onClose={() => setStartSheet(false)} />

      {selectedSessionId && (
        <SessionDetailSheet
          sessionId={selectedSessionId}
          onClose={() => setSelectedSessionId(null)}
          onDelete={(id) => {
            deleteSession(id)
            setSelectedSessionId(null)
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
          const id = startSession(pendingStart.id, today)
          setPendingStart(null)
          if (id) navigate(`entrenar/${id}`)
        }}
      />
    </div>
  )
}
