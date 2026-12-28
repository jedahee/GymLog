import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Check, Clock3, Play, Timer } from 'lucide-react'
import type { RoutineDay } from '../types'
import { useStore } from '../store'
import { navigate } from '../lib/router'
import { formatShort, todayKey, weekdayLabel } from '../lib/dates'
import { dayTotalSets, estimatedMinutes } from '../lib/stats'
import { ConfirmDialog, Sheet } from './Sheet'

interface StartWorkoutSheetProps {
  open: boolean
  onClose: () => void
  defaultDate?: string
  title?: string
}

export function StartWorkoutSheet({
  open,
  onClose,
  defaultDate,
  title = 'Empezar entrenamiento',
}: StartWorkoutSheetProps) {
  const { data, activeSession, startSession } = useStore()
  const [date, setDate] = useState(defaultDate ?? todayKey())
  const [pendingDay, setPendingDay] = useState<RoutineDay | null>(null)

  useEffect(() => {
    if (open) {
      setDate(defaultDate ?? todayKey())
      setPendingDay(null)
    }
  }, [open, defaultDate])

  const days = useMemo(
    () => [...data.days].sort((a, b) => a.weekday - b.weekday || a.name.localeCompare(b.name)),
    [data.days],
  )

  const alreadyDone = (day: RoutineDay) =>
    data.sessions.some(
      (session) => session.status === 'done' && session.dayId === day.id && session.date === date,
    )

  const begin = (day: RoutineDay) => {
    const id = startSession(day.id, date)
    setPendingDay(null)
    onClose()
    if (id) navigate(`entrenar/${id}`)
  }

  const requestStart = (day: RoutineDay) => {
    if (activeSession) {
      setPendingDay(day)
      return
    }
    begin(day)
  }

  return (
    <>
      <Sheet
        open={open}
        onClose={onClose}
        title={title}
        subtitle="Elige la rutina y la fecha. Las series se cargan con los datos de tu última sesión."
      >
        {activeSession && (
          <div className="active-notice">
            <div className="active-notice-text">
              <span className="status-dot" />
              <div>
                <strong>Tienes un entrenamiento en curso</strong>
                <p>
                  {activeSession.dayName} · {formatShort(activeSession.date)}
                </p>
              </div>
            </div>
            <button
              className="btn btn-soft btn-sm"
              onClick={() => {
                onClose()
                navigate(`entrenar/${activeSession.id}`)
              }}
            >
              Continuar
            </button>
          </div>
        )}

        <label className="field">
          <span className="field-label">
            <CalendarDays size={15} /> Fecha
          </span>
          <input
            type="date"
            value={date}
            onChange={(event) => {
              if (event.target.value) setDate(event.target.value)
            }}
          />
          <p className="field-help">Puedes elegir cualquier fecha, incluso un día anterior.</p>
        </label>

        <div className="start-day-list">
          {days.map((day) => {
            const done = alreadyDone(day)
            return (
              <button
                key={day.id}
                className={`start-day ${done ? 'is-done' : ''}`}
                onClick={() => requestStart(day)}
              >
                <span className="start-day-weekday">{weekdayLabel(day.weekday).slice(0, 3)}</span>
                <span className="start-day-main">
                  <strong>{day.name}</strong>
                  <span>
                    {day.optional && <em className="start-day-optional">Vuelta</em>}
                    {day.exercises.length} ejercicios · {dayTotalSets(day)} series
                    <span className="inline-meta">
                      <Clock3 size={12} /> {estimatedMinutes(day)} min
                    </span>
                  </span>
                </span>
                {done ? (
                  <span className="done-badge">
                    <Check size={13} /> Hecho
                  </span>
                ) : (
                  <span className="start-play">
                    <Play size={16} fill="currentColor" />
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {days.length === 0 && (
          <div className="inline-empty">
            <Timer size={22} />
            <p>Todavía no tienes rutinas. Crea una desde la pestaña Rutina.</p>
          </div>
        )}

        <p className="sheet-hint">
          Si ya entrenaste ese día, puedes registrar la sesión igualmente y completar solo lo que
          recuerdes.
        </p>
      </Sheet>

      <ConfirmDialog
        open={Boolean(pendingDay)}
        title="Descartar entrenamiento en curso"
        message={`Se perderán las series marcadas de ${activeSession?.dayName ?? 'la sesión actual'}. ¿Quieres empezar ${pendingDay?.name ?? 'otra rutina'} igualmente?`}
        confirmLabel="Descartar y empezar"
        danger
        onCancel={() => setPendingDay(null)}
        onConfirm={() => {
          if (pendingDay) begin(pendingDay)
        }}
      />
    </>
  )
}
