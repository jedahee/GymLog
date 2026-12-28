import { useMemo, useState } from 'react'
import {
  ArrowRight,
  CalendarPlus,
  Check,
  ChevronRight,
  Clock3,
  History as HistoryIcon,
  Play,
} from 'lucide-react'
import type { WorkoutSession } from '../types'
import { useStore } from '../store'
import { navigate } from '../lib/router'
import {
  formatClock,
  formatDuration,
  formatMonth,
  formatNumber,
  formatShort,
  formatWeight,
} from '../lib/dates'
import {
  doneSessions,
  sessionDurationMs,
  sessionSetsDone,
  sessionTimeSeconds,
  sessionTotalSets,
  sessionVolume,
  sortSessionsDesc,
} from '../lib/stats'
import { StartWorkoutSheet } from '../components/StartWorkoutSheet'
import { SessionDetailSheet } from '../components/SessionDetailSheet'
import { EmptyState, PageHeader } from '../components/ui'

function summaryLine(session: WorkoutSession): string {
  const parts = [`${sessionSetsDone(session)}/${sessionTotalSets(session)} series`]
  const volume = sessionVolume(session)
  const time = sessionTimeSeconds(session)
  const duration = sessionDurationMs(session)
  if (volume > 0) parts.push(`${formatNumber(volume, 0)} kg`)
  if (time > 0) parts.push(formatClock(time))
  if (duration > 0) parts.push(formatDuration(duration))
  return parts.join(' · ')
}

export function HistoryScreen() {
  const { data, activeSession, deleteSession } = useStore()
  const [startSheet, setStartSheet] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)

  const sessions = useMemo(() => sortSessionsDesc(doneSessions(data.sessions)), [data.sessions])
  const groups = useMemo(() => {
    const map = new Map<string, WorkoutSession[]>()
    for (const session of sessions) {
      const key = session.date.slice(0, 7)
      const list = map.get(key) ?? []
      list.push(session)
      map.set(key, list)
    }
    return [...map.entries()]
  }, [sessions])

  return (
    <div className="screen history-screen">
      <PageHeader
        eyebrow="Tu recorrido"
        title="Historial"
        subtitle={
          sessions.length
            ? `${sessions.length} ${sessions.length === 1 ? 'sesión registrada' : 'sesiones registradas'}`
            : 'Todavía no hay sesiones'
        }
        action={
          <button className="btn btn-soft btn-sm" onClick={() => setStartSheet(true)}>
            <CalendarPlus size={16} /> Registrar
          </button>
        }
      />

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
        </section>
      )}

      {sessions.length === 0 && !activeSession ? (
        <EmptyState
          icon={<HistoryIcon size={26} />}
          title="Sin entrenamientos aún"
          text="Cuando termines tu primera sesión, aparecerá aquí con las series, el volumen y la duración."
          action={
            <button className="btn btn-primary" onClick={() => setStartSheet(true)}>
              <Play size={16} fill="currentColor" /> Registrar entrenamiento
            </button>
          }
        />
      ) : (
        <div className="history-groups">
          {groups.map(([month, list]) => (
            <section className="history-group" key={month}>
              <div className="history-month">
                <h2>{formatMonth(`${month}-01`)}</h2>
                <span>
                  {list.length} {list.length === 1 ? 'sesión' : 'sesiones'}
                </span>
              </div>
              <div className="history-list">
                {list.map((session) => (
                  <button
                    className="history-row"
                    key={session.id}
                    onClick={() => setSelectedSessionId(session.id)}
                  >
                    <span className="history-date">
                      <strong>{Number(session.date.slice(-2))}</strong>
                      <span>{formatShort(session.date).split(' ')[0]}</span>
                    </span>
                    <span className="history-main">
                      <strong>{session.dayName}</strong>
                      <span>{summaryLine(session)}</span>
                      {sessionVolume(session) === 0 && sessionTimeSeconds(session) === 0 && (
                        <span className="history-muted">Sin series cargadas</span>
                      )}
                    </span>
                    <ChevronRight size={19} className="muted" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {sessions.length > 0 && (
        <div className="history-totals card">
          <div>
            <span>Volumen total</span>
            <strong>
              {formatWeight(sessions.reduce((total, session) => total + sessionVolume(session), 0))}
            </strong>
          </div>
          <div>
            <span>Series totales</span>
            <strong>{sessions.reduce((total, session) => total + sessionSetsDone(session), 0)}</strong>
          </div>
          <div>
            <span>Tiempo total</span>
            <strong>
              <Clock3 size={14} />{' '}
              {formatClock(sessions.reduce((total, session) => total + sessionTimeSeconds(session), 0))}
            </strong>
          </div>
        </div>
      )}

      <StartWorkoutSheet
        open={startSheet}
        onClose={() => setStartSheet(false)}
        title="Registrar entrenamiento"
      />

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

      {sessions.length > 0 && (
        <p className="history-footnote">
          <Check size={13} /> Las sesiones se guardan solo en este dispositivo.
        </p>
      )}
    </div>
  )
}
