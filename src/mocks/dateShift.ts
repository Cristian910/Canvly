/**
 * The mock dataset in `data.ts` was authored as if "today" were March 25, 2025 —
 * that's the date around which the sample comments, approvals, and notifications
 * cluster. Hardcoding dates like that means the demo looks increasingly stale
 * (no "upcoming deadlines", activity feed dated over a year ago) every day that
 * passes after it was written.
 *
 * To keep the portfolio demo feeling alive no matter when it's opened, every
 * ISO date / datetime string in the mock data is shifted by the gap between
 * that authored anchor date and the real "today" at runtime. Everything else
 * (relative ordering, which phases are "pending" vs "completed", overdue
 * invoices, etc.) stays exactly as designed — only the absolute dates move.
 */

const DATASET_ANCHOR = new Date(2025, 2, 25) // March 25, 2025

function computeShiftDays(): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const anchor = new Date(DATASET_ANCHOR)
  anchor.setHours(0, 0, 0, 0)
  return Math.round((today.getTime() - anchor.getTime()) / 86_400_000)
}

export const MOCK_DATA_SHIFT_DAYS = computeShiftDays()

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const DATE_TIME_RE = /^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}:\d{2}(?:\.\d+)?)(Z)?$/

function shiftDateOnly(match: RegExpMatchArray, days: number): string {
  const [, y, m, d] = match
  const date = new Date(Number(y), Number(m) - 1, Number(d))
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function shiftDateTime(match: RegExpMatchArray, days: number): string {
  const [, y, m, d, time, z] = match
  const date = new Date(Number(y), Number(m) - 1, Number(d))
  date.setDate(date.getDate() + days)
  const datePart = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  return `${datePart}${time}${z ?? ''}`
}

function shiftIfDateLike(value: string, days: number): string {
  const dt = DATE_TIME_RE.exec(value)
  if (dt) return shiftDateTime(dt, days)
  const d = DATE_ONLY_RE.exec(value)
  if (d) return shiftDateOnly(d, days)
  return value
}

/** Recursively walks any plain object/array and shifts ISO date-like strings it finds. */
export function deepShiftDates<T>(value: T, days: number = MOCK_DATA_SHIFT_DAYS): T {
  if (typeof value === 'string') return shiftIfDateLike(value, days) as unknown as T
  if (Array.isArray(value)) return value.map((v) => deepShiftDates(v, days)) as unknown as T
  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {}
    for (const key of Object.keys(value as object)) {
      result[key] = deepShiftDates((value as Record<string, unknown>)[key], days)
    }
    return result as T
  }
  return value
}
