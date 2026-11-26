import { describe, expect, it } from 'vitest'
import {
  validateAmount,
  validateDayOfMonth,
  validateGoalTargetDate,
  validateRequired,
  validateSettingsStartDay,
} from '../domain/validation'

describe('validateRequired', () => {
  it('rejects empty', () => {
    expect(validateRequired('', 'Name').valid).toBe(false)
    expect(validateRequired('  ', 'Name').valid).toBe(false)
  })
  it('accepts non-empty', () => {
    expect(validateRequired('abc', 'Name').valid).toBe(true)
  })
})

describe('validateAmount', () => {
  it('rejects zero and negatives', () => {
    expect(validateAmount(0).valid).toBe(false)
    expect(validateAmount(-1).valid).toBe(false)
  })
  it('rejects too large', () => {
    expect(validateAmount(2_000_000_000).valid).toBe(false)
  })
  it('accepts positive', () => {
    expect(validateAmount(100).valid).toBe(true)
  })
})

describe('validateGoalTargetDate', () => {
  it('rejects past', () => {
    expect(validateGoalTargetDate('2020-01-01').valid).toBe(false)
  })
  it('rejects invalid', () => {
    expect(validateGoalTargetDate('not-a-date').valid).toBe(false)
    expect(validateGoalTargetDate('2025-13-01').valid).toBe(false)
  })
  it('accepts future valid', () => {
    expect(validateGoalTargetDate('2099-12-31').valid).toBe(true)
  })
})

describe('validateDayOfMonth', () => {
  it('range 1..28', () => {
    expect(validateDayOfMonth(0).valid).toBe(false)
    expect(validateDayOfMonth(29).valid).toBe(false)
    expect(validateDayOfMonth(15).valid).toBe(true)
  })
})

describe('validateSettingsStartDay', () => {
  it('delegates', () => {
    expect(validateSettingsStartDay(1).valid).toBe(true)
  })
})
