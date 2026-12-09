import { useId, useMemo, useState } from 'react'
import {
  ChevronRight,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import type { ExerciseKind } from '../types'
import { useStore } from '../store'
import { formatSeconds, formatShort, formatWeight } from '../lib/dates'
import {
  exerciseMaxSeconds,
  exerciseMaxWeight,
  summarizeExercises,
  type ExerciseSummary,
} from '../lib/stats'
import { EmptyState, PageHeader } from '../components/ui'
import { ExerciseIcon } from '../components/ExerciseIcon'
import { Sheet } from '../components/Sheet'

interface Point {
  label: string
  value: number
}

function valueLabel(kind: ExerciseKind, value: number): string {
  return kind === 'weight' ? formatWeight(value) : formatSeconds(value)
}

function Sparkline({ points, kind }: { points: Point[]; kind: ExerciseKind }) {
  if (points.length === 0) {
    return <span className="spark-empty">—</span>
  }
  const recent = points.slice(-8)
  const values = recent.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const width = 86
  const height = 38
  const pad = 4
  const coords = recent.map((point, index) => ({
    x:
      recent.length === 1
        ? width / 2
        : pad + (index / (recent.length - 1)) * (width - pad * 2),
    y: height - pad - ((point.value - min) / range) * (height - pad * 2),
  }))
  const path = coords.map((coord, index) => `${index === 0 ? 'M' : 'L'}${coord.x},${coord.y}`).join(' ')
  const last = coords[coords.length - 1]
  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Tendencia: ${recent.map((point) => valueLabel(kind, point.value)).join(', ')}`}
    >
      <path className="spark-area" d={`${path} L${last.x},${height - pad} L${coords[0].x},${height - pad} Z`} />
      <path className="spark-line" d={path} />
      <circle className="spark-dot" cx={last.x} cy={last.y} r={2.8} />
    </svg>
  )
}

function LineChart({ points, kind }: { points: Point[]; kind: ExerciseKind }) {
  const gradientId = useId().replace(/:/g, '')
  if (points.length === 0) {
    return (
      <div className="chart-empty">
        <TrendingUp size={22} />
        <p>Aquí verás la evolución cuando registres este ejercicio.</p>
      </div>
    )
  }
  const recent = points.slice(-12)
  const values = recent.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const padding = min === max ? Math.max(1, max * 0.1) : (max - min) * 0.12
  const low = Math.max(0, min - padding)
  const high = max + padding
  const width = 340
  const height = 170
  const padX = 12
  const padTop = 18
  const padBottom = 24
  const coords = recent.map((point, index) => ({
    x:
      recent.length === 1
        ? width / 2
        : padX + (index / (recent.length - 1)) * (width - padX * 2),
    y: height - padBottom - ((point.value - low) / (high - low)) * (height - padTop - padBottom),
  }))
  const path = coords.map((coord, index) => `${index === 0 ? 'M' : 'L'}${coord.x},${coord.y}`).join(' ')
  const last = coords[coords.length - 1]
  const first = coords[0]

  return (
    <svg className="line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Evolución semanal">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.2, 0.5, 0.8].map((ratio) => (
        <line
          key={ratio}
          className="chart-grid"
          x1={padX}
          x2={width - padX}
          y1={padTop + ratio * (height - padTop - padBottom)}
          y2={padTop + ratio * (height - padTop - padBottom)}
        />
      ))}
      <path
        d={`${path} L${last.x},${height - padBottom} L${first.x},${height - padBottom} Z`}
        fill={`url(#${gradientId})`}
      />
      <path className="chart-line" d={path} />
      {coords.map((coord, index) => (
        <circle
          key={index}
          className={index === coords.length - 1 ? 'chart-dot last' : 'chart-dot'}
          cx={coord.x}
          cy={coord.y}
          r={index === coords.length - 1 ? 4 : 2.3}
        />
      ))}
      <text className="chart-label" x={padX} y={height - 5}>
        {recent[0].label}
      </text>
      <text className="chart-label end" x={width - padX} y={height - 5}>
        {recent[recent.length - 1].label}
      </text>
      <text className="chart-value" x={padX} y={12}>
        {valueLabel(kind, max)}
      </text>
      <text className="chart-value low" x={padX} y={height - padBottom - 6}>
        {valueLabel(kind, min)}
      </text>
      <text className="chart-value end" x={last.x} y={last.y - 9}>
        {valueLabel(kind, recent[recent.length - 1].value)}
      </text>
    </svg>
  )
}

export function ProgressScreen() {
  const { data } = useStore()
  const summaries = useMemo(() => summarizeExercises(data), [data])
  const [selected, setSelected] = useState<ExerciseSummary | null>(null)

  const tracked = summaries.filter((summary) => summary.entries.length > 0)
  const records = summaries.filter((summary) => summary.record.value > 0).length

  return (
    <div className="screen progress-screen">
      <PageHeader
        eyebrow="Tu evolución"
        title="Progreso"
        subtitle="Peso y tiempo por ejercicio, semana a semana"
      />

      {summaries.length === 0 ? (
        <EmptyState
          icon={<TrendingUp size={26} />}
          title="Todavía no hay ejercicios"
          text="Crea una rutina y registra entrenamientos para empezar a ver tu progreso."
        />
      ) : (
        <>
          <div className="progress-overview">
            <div>
              <span>Ejercicios</span>
              <strong>{summaries.length}</strong>
            </div>
            <div>
              <span>Con historial</span>
              <strong>{tracked.length}</strong>
            </div>
            <div>
              <span>Récords</span>
              <strong>{records}</strong>
            </div>
          </div>

          {tracked.length === 0 && (
            <p className="progress-hint">
              <TrendingUp size={14} /> Cuando completes series, verás aquí tu progresión y tus
              récords.
            </p>
          )}

          <div className="progress-list">
            {summaries.map((summary) => (
              <button
                key={summary.name}
                className={`progress-row ${summary.entries.length === 0 ? 'no-data' : ''}`}
                onClick={() => setSelected(summary)}
              >
                <ExerciseIcon
                  icon={summary.icon}
                  name={summary.name}
                  size="md"
                  className={`progress-row-icon kind-${summary.kind}`}
                />
                <span className="progress-row-main">
                  <span className="progress-row-title">
                    <strong>{summary.name}</strong>
                    {summary.record.value > 0 && (
                      <span className="record-pill">
                        <Trophy size={11} /> {valueLabel(summary.kind, summary.record.value)}
                      </span>
                    )}
                  </span>
                  <span className="progress-row-last">
                    {summary.lastDate
                      ? `${formatShort(summary.lastDate)} · ${summary.lastText}`
                      : 'Sin registros todavía'}
                  </span>
                </span>
                <span className="progress-row-chart">
                  <Sparkline points={summary.points} kind={summary.kind} />
                </span>
                <ChevronRight size={17} className="muted" />
              </button>
            ))}
          </div>
        </>
      )}

      {selected && (
        <ExerciseDetailSheet
          summary={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

function ExerciseDetailSheet({
  summary,
  onClose,
}: {
  summary: ExerciseSummary
  onClose: () => void
}) {
  const entries = [...summary.entries].reverse().slice(0, 16)
  return (
    <Sheet
      open
      onClose={onClose}
      title={summary.name}
      subtitle={`${summary.kind === 'weight' ? 'Peso y repeticiones' : 'Por tiempo'} · ${summary.entries.length} ${summary.entries.length === 1 ? 'sesión' : 'sesiones'}`}
    >
      <div className="detail-stats">
        <div>
          <span>Récord</span>
          <strong>
            {summary.record.value > 0
              ? valueLabel(summary.kind, summary.record.value)
              : '—'}
          </strong>
          {summary.record.date && <em>{formatShort(summary.record.date)}</em>}
        </div>
        <div>
          <span>Última</span>
          <strong>
            {summary.lastExercise
              ? valueLabel(
                  summary.kind,
                  summary.kind === 'weight'
                    ? exerciseMaxWeight(summary.lastExercise)
                    : exerciseMaxSeconds(summary.lastExercise),
                )
              : '—'}
          </strong>
          {summary.lastDate && <em>{formatShort(summary.lastDate)}</em>}
        </div>
        <div>
          <span>Sesiones</span>
          <strong>{summary.entries.length}</strong>
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-card-head">
          <div>
            <h3>Mejor serie por semana</h3>
            <p>
              {summary.kind === 'weight'
                ? 'Peso máximo levantado en cada semana.'
                : 'Duración máxima en cada semana.'}
            </p>
          </div>
          <TrendingUp size={18} />
        </div>
        <LineChart points={summary.points} kind={summary.kind} />
      </div>

      <div className="progress-detail-list">
        <h3>Historial del ejercicio</h3>
        {entries.length === 0 && (
          <p className="muted">Todavía no registraste series de este ejercicio.</p>
        )}
        {entries.map((entry, index) => (
          <div className="progress-detail-row" key={`${entry.session.id}-${index}`}>
            <div>
              <strong>{formatShort(entry.session.date)}</strong>
              <span>{entry.session.dayName}</span>
            </div>
            <div className="progress-detail-values">
              <span>
                {valueLabel(
                  summary.kind,
                  summary.kind === 'weight'
                    ? exerciseMaxWeight(entry.exercise)
                    : exerciseMaxSeconds(entry.exercise),
                )}
              </span>
              <em>{entry.exercise.sets.filter((set) => set.done).map((set, setIndex) => (
                <span key={setIndex}>
                  {summary.kind === 'weight'
                    ? `${set.weight || '0'}×${set.reps || '—'}`
                    : `${set.seconds || '0'}s`}
                </span>
              ))}</em>
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  )
}
