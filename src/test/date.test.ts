import { describe, expect, it } from 'vitest'
import {
  addMonthsToMonthKey,
  budgetMonthRange,
  clampDay,
  daysBetween,
  formatDate,
  monthKey,
  monthKeyFromIso,
  monthsBetween,
  toIsoDate,
} from '../domain/date'

describe('monthKey', () => {
  it('returns YYYY-MM', () => {
    expect(monthKey(new Date(2025, 0, 15))).toBe('2025-01')
    expect(monthKey(new Date(2025, 11, 1))).toBe('2025-12')
  })
})

describe('monthKeyFromIso', () => {
  it('slices first 7 chars', () => {
    expect(monthKeyFromIso('2025-03-14')).toBe('2025-03')
  })
})

describe('addMonthsToMonthKey', () => {
  it('adds months with rollover', () => {
    expect(addMonthsToMonthKey('2025-01', 1)).toBe('2025-02')
    expect(addMonthsToMonthKey('2025-12', 1)).toBe('2026-01')
    expect(addMonthsToMonthKey('2025-01', 12)).toBe('2026-01')
  })
})

describe('daysBetween', () => {
  it('counts days', () => {
    expect(daysBetween('2025-01-01', '2025-01-02')).toBe(1)
    expect(daysBetween('2025-01-01', '2025-01-01')).toBe(0)
  })
})

describe('monthsBetween', () => {
  it('counts whole months, min 0', () => {
    expect(monthsBetween('2025-01-01', '2025-03-01')).toBe(2)
    expect(monthsBetween('2025-03-01', '2025-01-01')).toBe(0)
  })
})

describe('budgetMonthRange', () => {
  it('uses start day', () => {
    const r = budgetMonthRange(new Date(2025, 2, 10), 5)
    expect(r.start).toBe('2025-03-05')
    expect(r.end).toBe('2025-04-04')
    expect(r.key).toBe('2025-03')
  })

  it('rolls back when before start day', () => {
    const r = budgetMonthRange(new Date(2025, 2, 3), 5)
    expect(r.start).toBe('2025-02-05')
  })

  it('clamps start day to 28', () => {
    const r = budgetMonthRange(new Date(2025, 1, 15), 31)
    expect(r.start.endsWith('-28') || r.start.endsWith('-27')).toBe(true)
  })
})

describe('formatDate', () => {
  it('iso default', () => {
    expect(formatDate('2025-03-14', 'iso')).toBe('2025-03-14')
  })

  it('dmy', () => {
    expect(formatDate('2025-03-14', 'dmy')).toMatch(/14.*03.*2025/)
  })
})

describe('clampDay', () => {
  it('clamps to month length', () => {
    expect(clampDay(2025, 2, 31)).toBe(28)
    expect(clampDay(2025, 1, 15)).toBe(15)
  })
})

describe('toIsoDate', () => {
  it('formats date', () => {
    expect(toIsoDate(new Date(2025, 2, 14))).toBe('2025-03-14')
  })
})
