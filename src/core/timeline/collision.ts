import type { Phase, PhaseConflict } from '@/types'


/**
 * Detecta y resuelve conflictos después de mover una fase.
 * Propaga el empuje en cascada hacia la derecha.
 * No empuja fases que terminan antes de la fase movida.
 */
export function resolveConflicts(phases: Phase[], movedPhaseId: string): PhaseConflict[] {
  const conflicts: PhaseConflict[] = []
  const movedPhase = phases.find((p) => p.id === movedPhaseId)
  if (!movedPhase) return []

  const others = phases
    .filter((p) => p.id !== movedPhaseId)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))

  let propagatedEnd = movedPhase.endDate

  for (const phase of others) {
    if (phase.startDate < propagatedEnd && phase.endDate > movedPhase.startDate) {
      const phaseDurationMs =
        new Date(phase.endDate).getTime() - new Date(phase.startDate).getTime()
      const phaseDurationDays = phaseDurationMs / 86_400_000

      const pushMs =
        new Date(propagatedEnd).getTime() - new Date(phase.startDate).getTime()
      const pushDays = Math.ceil(pushMs / 86_400_000)

      if (pushDays > 0) {
        conflicts.push({ phaseId: phase.id, conflictsWith: movedPhaseId, pushDays })

        const newEnd = new Date(propagatedEnd)
        newEnd.setUTCDate(newEnd.getUTCDate() + phaseDurationDays)
        propagatedEnd = newEnd.toISOString().split('T')[0]
      }
    }
  }

  return conflicts
}
