import { describe, expect, it } from 'vitest'
import {
  goalProjection,
  goalStatus,
  whatIfGoal,
} from '../domain/savings'
import type { SavingsGoal } from '../domain/types'

const goal: SavingsGoal = {
  id: 'g1',
  name: 'Fund',
  targetAmount: 10000,
  targetDate: '2025-06-01',
  savedAmount: 0,
  createdAt: '2025-01-01',
}

describe('goalProjection', () => {
  it('computes monthly needed', () => {
    const p = goalProjection(goal, '2025-01-01', 0)
    // months between Jan and Jun = 5
    expect(p.monthsRemaining).toBe(5)
    expect(p.monthlyNeeded).toBe(2000)
  })

  it('marks reached when saved >= target', () => {
    const reached = { ...goal, savedAmount: 10000 }
    const p = goalProjection(reached, '2025-01-01', 1000)
    expect(p.targetReached).toBe(true)
    expect(p.monthlyNeeded).toBe(0)
  })

  it('returns null projected date when monthly amount <= 0', () => {
    const p = goalProjection(goal, '2025-01-01', 0)
    // monthlyAmount param 0 => no plan
    expect(p.projectedDate).toBeNull()
  })

  it('computes projected date with monthly amount', () => {
    const p = goalProjection(goal, '2025-01-01', 2000)
    expect(p.projectedDate).not.toBeNull()
    expect(p.aheadByMonths).toBeGreaterThanOrEqual(0)
  })

  it('whatIfGoal delegates', () => {
    expect(whatIfGoal(goal, '2025-01-01', 5000)).toEqual(
      goalProjection(goal, '2025-01-01', 5000),
    )
  })
})

describe('goalStatus', () => {
  it('on-track when no elapsed months', () => {
    const s = goalStatus(goal, 2000, '2025-01-01')
    expect(s.state).toBe('on-track')
  })

  it('ahead when saved exceeds expected', () => {
    const g = { ...goal, savedAmount: 5000 }
    const s = goalStatus(g, 1000, '2025-02-01')
    // elapsedMonths = 1, expected 1000, saved 5000 => ahead
    expect(s.state).toBe('ahead')
  })

  it('behind when saved below expected', () => {
    const g = { ...goal, savedAmount: 0 }
    const s = goalStatus(g, 1000, '2025-02-01')
    expect(s.state).toBe('behind')
  })
})
