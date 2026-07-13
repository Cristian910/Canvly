import { describe, it, expect } from 'vitest'
import { resolveConflicts } from '../collision'
import type { Phase } from '@/types'

// ─── Test helpers ─────────────────────────────────────────────────────────────

function makePhase(id: string, start: string, end: string): Phase {
  return {
    id,
    projectId: 'proj1',
    name: id,
    status: 'pending',
    startDate: start,
    endDate: end,
    order: 0,
    dependsOn: [],
    color: '#6366f1',
    description: null,
  }
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('resolveConflicts', () => {
  describe('no conflicts', () => {
    it('returns empty array when phases do not overlap', () => {
      const phases = [
        makePhase('A', '2025-03-01', '2025-03-10'),
        makePhase('B', '2025-03-15', '2025-03-25'),
      ]
      expect(resolveConflicts(phases, 'A')).toHaveLength(0)
    })

    it('returns empty when phases touch but do not overlap (end === start)', () => {
      const phases = [
        makePhase('A', '2025-03-01', '2025-03-10'),
        makePhase('B', '2025-03-10', '2025-03-20'),
      ]
      // A ends on 03-10, B starts on 03-10 → adjacent, not overlapping
      expect(resolveConflicts(phases, 'A')).toHaveLength(0)
    })

    it('does not push phases that end before the moved phase starts', () => {
      const phases = [
        makePhase('A', '2025-03-10', '2025-03-20'),
        makePhase('B', '2025-03-01', '2025-03-08'),
      ]
      expect(resolveConflicts(phases, 'A')).toHaveLength(0)
    })

    it('returns empty when movedPhaseId does not exist', () => {
      const phases = [makePhase('A', '2025-03-01', '2025-03-10')]
      expect(resolveConflicts(phases, 'nonexistent')).toHaveLength(0)
    })
  })

  describe('single conflict', () => {
    it('detects overlap and returns a positive pushDays', () => {
      const phases = [
        makePhase('A', '2025-03-01', '2025-03-15'),
        makePhase('B', '2025-03-10', '2025-03-20'),
      ]
      const conflicts = resolveConflicts(phases, 'A')

      expect(conflicts).toHaveLength(1)
      expect(conflicts[0].phaseId).toBe('B')
      expect(conflicts[0].conflictsWith).toBe('A')
      expect(conflicts[0].pushDays).toBeGreaterThan(0)
    })

    it('pushDays equals the number of overlapping days (ceil)', () => {
      // A ends 03-15, B starts 03-10 → overlap of 5 days
      const phases = [
        makePhase('A', '2025-03-01', '2025-03-15'),
        makePhase('B', '2025-03-10', '2025-03-20'),
      ]
      const conflicts = resolveConflicts(phases, 'A')
      // push = 03-15 - 03-10 = 5 days
      expect(conflicts[0].pushDays).toBe(5)
    })
  })

  describe('cascade conflicts', () => {
    it('pushes two subsequent overlapping phases', () => {
      const phases = [
        makePhase('A', '2025-03-01', '2025-03-20'),
        makePhase('B', '2025-03-10', '2025-03-25'),
        makePhase('C', '2025-03-22', '2025-03-30'),
      ]
      const conflicts = resolveConflicts(phases, 'A')

      expect(conflicts).toHaveLength(2)
      const ids = conflicts.map((c) => c.phaseId)
      expect(ids).toContain('B')
      expect(ids).toContain('C')
    })

    it('cascade push is larger for the second block than the first', () => {
      const phases = [
        makePhase('A', '2025-03-01', '2025-03-20'),
        makePhase('B', '2025-03-10', '2025-03-25'),
        makePhase('C', '2025-03-22', '2025-03-30'),
      ]
      const conflicts = resolveConflicts(phases, 'A')
      const bConflict = conflicts.find((c) => c.phaseId === 'B')!
      const cConflict = conflicts.find((c) => c.phaseId === 'C')!

      // C is pushed further right because it accumulates the B push
      expect(cConflict.pushDays).toBeGreaterThanOrEqual(bConflict.pushDays)
    })
  })

  describe('edge cases', () => {
    it('handles a single phase with no others', () => {
      const phases = [makePhase('A', '2025-03-01', '2025-03-10')]
      expect(resolveConflicts(phases, 'A')).toHaveLength(0)
    })

    it('only references the moved phase as conflictsWith', () => {
      const phases = [
        makePhase('A', '2025-03-01', '2025-03-20'),
        makePhase('B', '2025-03-10', '2025-03-25'),
        makePhase('C', '2025-03-22', '2025-03-30'),
      ]
      const conflicts = resolveConflicts(phases, 'A')
      // All conflicts reference the moved phase, not each other
      conflicts.forEach((c) => {
        expect(c.conflictsWith).toBe('A')
      })
    })
  })
})
