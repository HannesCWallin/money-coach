import { describe, expect, it } from 'vitest'
import {
  budgetSummary,
  categoryBudgetStatus,
  sumTransactions,
  transactionsInRange,
} from '../domain/budget'
import type { Transaction } from '../domain/types'

const tx = (over: Partial<Transaction>): Transaction => ({
  id: '1',
  type: 'expense',
  amount: 100,
  categoryId: 'food',
  date: '2025-03-10',
  note: '',
  ...over,
})

describe('sumTransactions', () => {
  it('sums all', () => {
    const list = [tx({ amount: 100 }), tx({ amount: 200, type: 'income' })]
    expect(sumTransactions(list)).toBe(300)
  })

  it('filters by type', () => {
    const list = [tx({ amount: 100 }), tx({ amount: 200, type: 'income' })]
    expect(sumTransactions(list, 'expense')).toBe(100)
    expect(sumTransactions(list, 'income')).toBe(200)
  })
})

describe('transactionsInRange', () => {
  it('filters inclusive', () => {
    const list = [
      tx({ date: '2025-03-01' }),
      tx({ date: '2025-03-15' }),
      tx({ date: '2025-04-01' }),
    ]
    expect(transactionsInRange(list, '2025-03-01', '2025-03-31')).toHaveLength(2)
  })
})

describe('categoryBudgetStatus', () => {
  it('safe when under 80%', () => {
    const s = categoryBudgetStatus(1000, 500, 'food')
    expect(s.state).toBe('safe')
    expect(s.remaining).toBe(500)
    expect(s.ratio).toBe(0.5)
  })

  it('warning at 80%+', () => {
    const s = categoryBudgetStatus(1000, 800, 'food')
    expect(s.state).toBe('warning')
  })

  it('over when negative', () => {
    const s = categoryBudgetStatus(1000, 1200, 'food')
    expect(s.state).toBe('over')
    expect(s.remaining).toBe(-200)
  })

  it('handles zero limit', () => {
    const s = categoryBudgetStatus(0, 0, 'food')
    expect(s.ratio).toBe(0)
    const s2 = categoryBudgetStatus(0, 5, 'food')
    expect(s2.ratio).toBe(1)
  })
})

describe('budgetSummary', () => {
  it('computes income/expense/remaining and statuses', () => {
    const list = [
      tx({ type: 'income', amount: 1000, date: '2025-03-05', categoryId: 'salary' }),
      tx({ type: 'expense', amount: 300, date: "2025-03-06", categoryId: 'food' }),
    ]
    const summary = budgetSummary(list, [{ categoryId: 'food', monthlyAmount: 500 }], '2025-03-01', '2025-03-31')
    expect(summary.income).toBe(1000)
    expect(summary.expenses).toBe(300)
    expect(summary.remaining).toBe(700)
    expect(summary.categoryStatus[0].state).toBe('safe')
  })
})
