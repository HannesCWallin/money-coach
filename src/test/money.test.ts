import { describe, expect, it } from 'vitest'
import {
  clampMinor,
  formatMoney,
  minorUnitsFor,
  parseAmountToMinor,
} from '../domain/money'

describe('parseAmountToMinor', () => {
  it('parses simple amounts', () => {
    expect(parseAmountToMinor('100')).toBe(10000)
    expect(parseAmountToMinor('28 500')).toBe(2850000)
    expect(parseAmountToMinor('28500.50')).toBe(2850050)
  })

  it('handles comma decimals', () => {
    expect(parseAmountToMinor('28500,50')).toBe(2850050)
    expect(parseAmountToMinor('1.234,56')).toBe(123456)
    expect(parseAmountToMinor('1,234.56')).toBe(123456)
  })

  it('strips currency suffixes', () => {
    expect(parseAmountToMinor('250 kr')).toBe(25000)
    expect(parseAmountToMinor('250 SEK')).toBe(25000)
  })

  it('returns null for invalid input', () => {
    expect(parseAmountToMinor('')).toBeNull()
    expect(parseAmountToMinor('abc')).toBeNull()
    expect(parseAmountToMinor('1.2.3')).toBeNull()
  })

  it('rounds to minor units', () => {
    expect(parseAmountToMinor('1.99')).toBe(199)
  })
})

describe('formatMoney', () => {
  it('formats SEK', () => {
    expect(formatMoney(10000, 'SEK', 'sv-SE')).toContain('100')
  })

  it('shows decimals when needed', () => {
    expect(formatMoney(12345, 'SEK', 'sv-SE')).toContain('123,45')
  })
})

describe('minorUnitsFor', () => {
  it('defaults to 100', () => {
    expect(minorUnitsFor('XYZ')).toBe(100)
  })

  it('returns 100 for known currencies', () => {
    expect(minorUnitsFor('SEK')).toBe(100)
    expect(minorUnitsFor('EUR')).toBe(100)
  })
})

describe('clampMinor', () => {
  it('clamps negatives to zero', () => {
    expect(clampMinor(-5)).toBe(0)
  })

  it('rounds', () => {
    expect(clampMinor(1.4)).toBe(1)
  })
})
