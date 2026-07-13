// ─── Timeline Snap & Pixel Utilities ─────────────────────────────────────────

export const PX_PER_DAY: Record<string, number> = {
  day: 120,
  week: 40,
  month: 14,
}

export function pxToDays(px: number, zoom: string): number {
  return Math.round(px / PX_PER_DAY[zoom])
}

export function daysToPx(days: number, zoom: string): number {
  return days * PX_PER_DAY[zoom]
}

/**
 * Diferencia en días entre dos fechas ISO (date-only).
 */
export function diffDays(start: string, end: string): number {
  return Math.round(
    (new Date(end).getTime() - new Date(start).getTime()) / 86_400_000
  )
}

/**
 * Suma N días a una fecha ISO y retorna la nueva fecha ISO.
 */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().split('T')[0]
}

/**
 * Calcula el nuevo startDate de una fase durante un drag.
 * cursorPx: posición del cursor relativa al borde izquierdo del contenedor del timeline.
 * cursorOffsetPx: offset del cursor respecto al borde izquierdo del bloque al iniciar el drag.
 * scrollOffsetDays: cuántos días representa el scroll horizontal actual.
 * timelineStartDate: fecha ISO que representa x=0 del timeline.
 */
export function computeNewStartDate(
  cursorPx: number,
  cursorOffsetPx: number,
  scrollOffsetDays: number,
  zoom: string,
  timelineStartDate: string
): string {
  const blockLeftPx = cursorPx - cursorOffsetPx
  const daysFromViewportLeft = pxToDays(blockLeftPx, zoom)
  const totalDays = daysFromViewportLeft + scrollOffsetDays
  return addDays(timelineStartDate, Math.max(0, totalDays))
}
