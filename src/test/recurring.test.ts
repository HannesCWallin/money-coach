import { describe, expect, it } from 'vitest'
import {
  recurringForMonth,
  recurringOccurrences,
  recurringTotal,
  transactionFromRecurring,
} from '../domain/recurring'
import type { RecurringTemplate } from '../domain/types'

const t: RecurringTemplate = {
  id: 'r1',
  name: 'Rent',
  type: 'expense',
  amount: 1000,
  categoryId: 'housing',
  dayOfMonth: 15,
  active: true,
}

describe('recurringForMonth', () => {
  it('includes active templates whose day fits month', () => {
    const feb = recurringForMonth([t], '2025-02')
    expect(feb).toHaveLength(1)
    const inactive = { ...t, active: false }
    expect(recurringForMonth([inactive], '2025-02')).toHaveLength(0)
  })
})

describe('recurringOccurrences', () => {
  it('produces an occurrence for active template', () => {
    const occ = recurringOccurrences([t], '2025-02')
    expect(occ).toHaveLength(1)
    expect(occ[0].date).toBe('2025-02-15')
  })

  it('keeps day when valid', () => {
    const occ = recurringOccurrences([{ ...t, dayOfMonth: 5 }], '2025-03')
    expect(occ[0].date).toBe('2025-03-05')
  })
})

describe('transactionFromRecurring', () => {
  it('builds transaction from occurrence', () => {
    const occ = recurringOccurrences([{ ...t, dayOfMonth: 5 }], '2025-03')[0]
    const tx = transactionFromRecurring(occ, 'tx1')
    expect(tx.id).toBe('tx1')
    expect(tx.type).toBe('expense')
    expect(tx.amount).toBe(1000)
    expect(tx.date).toBe('2025-03-05')
    expect(tx.recurringTemplateId).toBe(t.id)
  })
})

describe('recurringTotal', () => {
  it('sums active templates by type', () => {
    const list = [t, { ...t, id: 'r2', type: 'income' as const, amount: 500, active: true }]
    expect(recurringTotal(list, 'expense')).toBe(1000)
    expect(recurringTotal(list, 'income')).toBe(500)
  })
})
