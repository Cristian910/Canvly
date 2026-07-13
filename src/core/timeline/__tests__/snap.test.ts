import { describe, it, expect } from 'vitest'
import {
  pxToDays,
  daysToPx,
  diffDays,
  addDays,
  computeNewStartDate,
  PX_PER_DAY,
} from '../snap'

describe('Timeline snap utilities', () => {
  describe('pxToDays', () => {
    it('rounds to nearest day for week zoom', () => {
      expect(pxToDays(40, 'week')).toBe(1)   // 1 day exactly
      expect(pxToDays(60, 'week')).toBe(2)   // 1.5 days → rounds to 2
      expect(pxToDays(20, 'week')).toBe(1)   // 0.5 days → rounds to 1
    })

    it('uses correct px-per-day for each zoom level', () => {
      expect(pxToDays(PX_PER_DAY['day'], 'day')).toBe(1)
      expect(pxToDays(PX_PER_DAY['week'], 'week')).toBe(1)
      expect(pxToDays(PX_PER_DAY['month'], 'month')).toBe(1)
    })
  })

  describe('daysToPx', () => {
    it('is the inverse of pxToDays for whole days', () => {
      expect(daysToPx(5, 'week')).toBe(5 * PX_PER_DAY['week'])
      expect(daysToPx(10, 'day')).toBe(10 * PX_PER_DAY['day'])
    })
  })

  describe('diffDays', () => {
    it('calculates positive difference', () => {
      expect(diffDays('2025-03-01', '2025-03-10')).toBe(9)
    })

    it('returns 0 for same date', () => {
      expect(diffDays('2025-03-01', '2025-03-01')).toBe(0)
    })
  })

  describe('addDays', () => {
    it('adds days correctly', () => {
      expect(addDays('2025-03-01', 9)).toBe('2025-03-10')
    })

    it('handles month boundary', () => {
      expect(addDays('2025-03-28', 5)).toBe('2025-04-02')
    })

    it('handles year boundary', () => {
      expect(addDays('2024-12-28', 5)).toBe('2025-01-02')
    })
  })

  describe('computeNewStartDate', () => {
    it('returns timelineStartDate when cursor is at position 0 with 0 offset', () => {
      const result = computeNewStartDate(
        0,    // cursorPx
        0,    // cursorOffsetPx
        0,    // scrollOffsetDays
        'week',
        '2025-03-01'
      )
      expect(result).toBe('2025-03-01')
    })

    it('advances date based on cursor position', () => {
      // pxPerDay used via PX_PER_DAY
      const result = computeNewStartDate(
        PX_PER_DAY['week'] * 7, // cursor 7 days from left
        0,
        0,
        'week',
        '2025-03-01'
      )
      expect(result).toBe('2025-03-08')
    })

    it('accounts for scroll offset', () => {
      // pxPerDay used via PX_PER_DAY
      // Cursor at pixel 0, but scrolled 7 days → effective position is day 7
      const result = computeNewStartDate(
        0,
        0,
        7,  // scrollOffsetDays
        'week',
        '2025-03-01'
      )
      expect(result).toBe('2025-03-08')
    })

    it('accounts for cursor offset within the block', () => {
      // pxPerDay used via PX_PER_DAY
      // cursor is at 7 days, but was grabbed 7 days into the block
      // → block left edge is at 0 → stays at start date
      const result = computeNewStartDate(
        PX_PER_DAY['week'] * 7, // cursor at 7 days from left
        PX_PER_DAY['week'] * 7, // cursor was grabbed 7 days into the block
        0,
        'week',
        '2025-03-01'
      )
      expect(result).toBe('2025-03-01')
    })

    it('clamps to 0 (cannot drag before timeline start)', () => {
      const result = computeNewStartDate(
        -100, // cursor way to the left
        0,
        0,
        'week',
        '2025-03-01'
      )
      expect(result).toBe('2025-03-01') // clamped to start
    })
  })
})
