import type { Category, Transaction, TransactionType } from './types'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-housing', name: 'Housing', type: 'expense', builtIn: true },
  { id: 'cat-food', name: 'Groceries', type: 'expense', builtIn: true },
  { id: 'cat-dining', name: 'Dining out', type: 'expense', builtIn: true },
  { id: 'cat-transport', name: 'Transport', type: 'expense', builtIn: true },
  { id: 'cat-shopping', name: 'Shopping', type: 'expense', builtIn: true },
  { id: 'cat-fun', name: 'Entertainment', type: 'expense', builtIn: true },
  { id: 'cat-health', name: 'Health', type: 'expense', builtIn: true },
  { id: 'cat-bills', name: 'Bills', type: 'expense', builtIn: true },
  { id: 'cat-other', name: 'Other', type: 'expense', builtIn: true },
  { id: 'cat-salary', name: 'Salary', type: 'income', builtIn: true },
  { id: 'cat-freelance', name: 'Freelance', type: 'income', builtIn: true },
  { id: 'cat-gifts', name: 'Gifts', type: 'income', builtIn: true },
  { id: 'cat-other-income', name: 'Other income', type: 'income', builtIn: true },
]

export function categoriesFor(
  categories: Category[],
  type: TransactionType,
): Category[] {
  return categories.filter((category) => category.type === type)
}

export function categoryName(
  categories: Category[],
  categoryId: string,
): string {
  return categories.find((category) => category.id === categoryId)?.name ?? 'Uncategorized'
}

export function categoryTotalsByType(
  transactions: Transaction[],
  type: TransactionType,
): Record<string, number> {
  return transactions
    .filter((transaction) => transaction.type === type)
    .reduce<Record<string, number>>((totals, transaction) => {
      totals[transaction.categoryId] = (totals[transaction.categoryId] ?? 0) + transaction.amount
      return totals
    }, {})
}