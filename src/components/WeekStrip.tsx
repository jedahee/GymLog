import { Check } from 'lucide-react'
import type { AppData } from '../types'
import { formatLong, isFuture, isToday, isoWeekday, todayKey, weekDates } from '../lib/dates'
import { doneSessions, weekAttendance } from '../lib/stats'

interface WeekStripProps {
  data: AppData
  selected: string
  onSelect: (date: string) => void
}

const LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export function WeekStrip({ data, selected, onSelect }: WeekStripProps) {
  const dates = weekDates(todayKey())
  const attendance = weekAttendance(data, todayKey())

  return (
    <div className="week-strip-wrap">
      <div className="week-strip">
        {dates.map((date, index) => {
          const weekday = isoWeekday(date)
          const planned = data.days.some((day) => day.weekday === weekday && !day.optional)
          const done = doneSessions(data.sessions).some((session) => session.date === date)
          const today = isToday(date)
          return (
            <button
              key={date}
              className={`week-day ${selected === date ? 'selected' : ''} ${done ? 'done' : ''} ${today ? 'today' : ''}`}
              onClick={() => onSelect(date)}
              aria-label={`${formatLong(date)}${done ? ', entrenado' : planned ? ', planificado' : ''}`}
              aria-pressed={selected === date}
            >
              <span className="week-letter">{LETTERS[index]}</span>
              <span className="week-number">
                {done ? <Check size={14} strokeWidth={3} /> : date.slice(-2).replace(/^0/, '')}
              </span>
              <span className={`week-dot ${planned ? 'planned' : ''} ${done ? 'hidden' : ''}`} />
            </button>
          )
        })}
      </div>
      <div className="week-attendance">
        <span className="week-attendance-label">
          Semana {attendance.complete ? 'completa' : 'en curso'}
        </span>
        <span className="week-attendance-count">
          {attendance.count}/{attendance.target || 3}
        </span>
      </div>
      <div className="week-progress" aria-hidden="true">
        <span
          style={{
            width: `${Math.min(100, (attendance.count / Math.max(1, attendance.target || 3)) * 100)}%`,
          }}
        />
      </div>
    </div>
  )
}

export function WeekDayCaption({ data, date }: { data: AppData; date: string }) {
  const weekday = isoWeekday(date)
  const planned = data.days.filter((day) => day.weekday === weekday && !day.optional)
  const sessions = doneSessions(data.sessions).filter((session) => session.date === date)
  const future = isFuture(date)

  const parts: string[] = [formatLong(date)]
  if (sessions.length) {
    parts.push(sessions.map((session) => session.dayName).join(' + '))
  } else if (planned.length) {
    parts.push(planned.map((day) => day.name).join(' + '))
  } else {
    parts.push(future ? 'Descanso' : 'Sin entrenamiento')
  }

  return <p className="week-caption">{parts.join(' · ')}</p>
}
