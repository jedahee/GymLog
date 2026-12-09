export const WEEKDAYS = [
  { iso: 1, short: 'L', label: 'Lunes' },
  { iso: 2, short: 'M', label: 'Martes' },
  { iso: 3, short: 'X', label: 'Miércoles' },
  { iso: 4, short: 'J', label: 'Jueves' },
  { iso: 5, short: 'V', label: 'Viernes' },
  { iso: 6, short: 'S', label: 'Sábado' },
  { iso: 7, short: 'D', label: 'Domingo' },
] as const

const WEEKDAY_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const WEEKDAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MONTH_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MONTH_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

/** Local date -> YYYY-MM-DD (never UTC, avoids off-by-one days). */
export function dateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayKey(): string {
  return dateKey(new Date())
}

/** Local YYYY-MM-DD -> Date at local noon (safe around DST changes). */
export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0)
}

export function addDays(key: string, amount: number): string {
  const date = parseKey(key)
  date.setDate(date.getDate() + amount)
  return dateKey(date)
}

/** ISO weekday: 1 = Monday ... 7 = Sunday. */
export function isoWeekday(key: string): number {
  const day = parseKey(key).getDay()
  return day === 0 ? 7 : day
}

export function startOfWeek(key: string = todayKey()): string {
  return addDays(key, -(isoWeekday(key) - 1))
}

export function weekDates(anchor: string = todayKey()): string[] {
  const start = startOfWeek(anchor)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function weekdayLabel(iso: number): string {
  return WEEKDAYS.find((day) => day.iso === iso)?.label ?? ''
}

export function weekdayShort(iso: number): string {
  return WEEKDAYS.find((day) => day.iso === iso)?.short ?? ''
}

export function formatShort(key: string): string {
  const date = parseKey(key)
  return `${WEEKDAY_SHORT[date.getDay()]} ${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`
}

export function formatDayNumber(key: string): string {
  return String(parseKey(key).getDate())
}

export function formatMonth(key: string): string {
  const date = parseKey(key)
  const month = MONTH_LONG[date.getMonth()]
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`
}

export function formatLong(key: string): string {
  const date = parseKey(key)
  return `${WEEKDAY_LONG[date.getDay()]} ${date.getDate()} de ${MONTH_LONG[date.getMonth()]}`
}

export function isToday(key: string): boolean {
  return key === todayKey()
}

export function isFuture(key: string): boolean {
  return key > todayKey()
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds))
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatStopwatch(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatDuration(ms: number): string {
  if (!ms || ms < 0) return '—'
  const minutes = Math.max(1, Math.round(ms / 60000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${String(rest).padStart(2, '0')} min` : `${hours} h`
}

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat('es-AR', { maximumFractionDigits }).format(value)
}

export function formatWeight(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return `${formatNumber(value, 2)} kg`
}

export function formatSeconds(value: number): string {
  return `${formatNumber(value, 1)} s`
}

export function toNumber(value: string | number | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (!value) return 0
  const parsed = Number.parseFloat(String(value).replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : 0
}
