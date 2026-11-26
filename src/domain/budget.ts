import type { BudgetLimit, Transaction } from './types'

export type BudgetState = 'safe' | 'warning' | 'over'

export interface CategoryBudgetStatus {
  categoryId: string
  limit: number
  spent: number
  remaining: number
  ratio: number
  state: BudgetState
}

export interface BudgetSummary {
  income: number
  expenses: number
  remaining: number
  categorySpend: Record<string, number>
  categoryStatus: CategoryBudgetStatus[]
}

export function sumTransactions(
  transactions: Transaction[],
  type?: Transaction['type'],
): number {
  return transactions.reduce((total, transaction) => {
    if (type && transaction.type !== type) return total
    return total + transaction.amount
  }, 0)
}

export function transactionsInRange(
  transactions: Transaction[],
  start: string,
  end: string,
): Transaction[] {
  return transactions.filter(
    (transaction) => transaction.date >= start && transaction.date <= end,
  )
}

export function categoryTotals(transactions: Transaction[]): Record<string, number> {
  return transactions.reduce<Record<string, number>>((totals, transaction) => {
    totals[transaction.categoryId] = (totals[transaction.categoryId] ?? 0) + transaction.amount
    return totals
  }, {})
}

export function categoryBudgetStatus(
  limit: number,
  spent: number,
  categoryId: string,
): CategoryBudgetStatus {
  const remaining = limit - spent
  const ratio = limit > 0 ? spent / limit : spent > 0 ? 1 : 0
  const state: BudgetState = remaining < 0 ? 'over' : ratio >= 0.8 ? 'warning' : 'safe'
  return { categoryId, limit, spent, remaining, ratio, state }
}

export function budgetSummary(
  transactions: Transaction[],
  limits: BudgetLimit[],
  start: string,
  end: string,
): BudgetSummary {
  const inRange = transactionsInRange(transactions, start, end)
  const income = sumTransactions(inRange, 'income')
  const expenses = sumTransactions(inRange, 'expense')
  const categorySpend = categoryTotals(
    inRange.filter((transaction) => transaction.type === 'expense'),
  )

  const categoryStatus = limits.map((limit) =>
    categoryBudgetStatus(
      limit.monthlyAmount,
      categorySpend[limit.categoryId] ?? 0,
      limit.categoryId,
    ),
  )

  return {
    income,
    expenses,
    remaining: income - expenses,
    categorySpend,
    categoryStatus,
  }
}