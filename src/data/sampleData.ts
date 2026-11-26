import type { AppData, BudgetLimit, Category, RecurringTemplate, SavingsGoal, Settings, Transaction } from '../domain/types'
import { DEFAULT_CATEGORIES } from '../domain/categories'
import { todayIso } from '../domain/date'

export const DEFAULT_SETTINGS: Settings = {
  currency: 'SEK',
  budgetMonthStartDay: 1,
  theme: 'system',
  dateFormat: 'iso',
  locale: 'sv-SE',
  onboardingComplete: false,
}

export function createEmptyAppData(): AppData {
  return {
    settings: { ...DEFAULT_SETTINGS },
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    transactions: [],
    recurringTemplates: [],
    savingsGoals: [],
    budgetLimits: [],
  }
}

export function createSampleAppData(): AppData {
  const today = todayIso()
  const currentMonth = today.slice(0, 7)
  const previousMonthDate = new Date()
  previousMonthDate.setMonth(previousMonthDate.getMonth() - 1)
  const previousMonth = `${previousMonthDate.getFullYear()}-${String(
    previousMonthDate.getMonth() + 1,
  ).padStart(2, '0')}`

  const transactions: Transaction[] = [
    {
      id: 'sample-tx-1',
      type: 'income',
      amount: 2_850_000,
      categoryId: 'cat-salary',
      date: `${currentMonth}-25`,
      note: 'Salary',
    },
    {
      id: 'sample-tx-2',
      type: 'expense',
      amount: 1_250_000,
      categoryId: 'cat-housing',
      date: `${currentMonth}-01`,
      note: 'Rent',
    },
    {
      id: 'sample-tx-3',
      type: 'expense',
      amount: 85_000,
      categoryId: 'cat-food',
      date: `${currentMonth}-03`,
      note: 'Groceries',
    },
    {
      id: 'sample-tx-4',
      type: 'expense',
      amount: 42_000,
      categoryId: 'cat-dining',
      date: `${currentMonth}-05`,
      note: 'Dinner with friends',
    },
    {
      id: 'sample-tx-5',
      type: 'expense',
      amount: 55_000,
      categoryId: 'cat-transport',
      date: `${currentMonth}-06`,
      note: 'Monthly travel card',
    },
    {
      id: 'sample-tx-6',
      type: 'expense',
      amount: 129_000,
      categoryId: 'cat-shopping',
      date: `${currentMonth}-08`,
      note: 'New shoes',
    },
    {
      id: 'sample-tx-7',
      type: 'expense',
      amount: 79_000,
      categoryId: 'cat-fun',
      date: `${currentMonth}-10`,
      note: 'Cinema and snacks',
    },
    {
      id: 'sample-tx-8',
      type: 'expense',
      amount: 64_000,
      categoryId: 'cat-food',
      date: `${previousMonth}-04`,
      note: 'Groceries',
    },
    {
      id: 'sample-tx-9',
      type: 'expense',
      amount: 28_000,
      categoryId: 'cat-dining',
      date: `${previousMonth}-12`,
      note: 'Lunch out',
    },
    {
      id: 'sample-tx-10',
      type: 'income',
      amount: 2_850_000,
      categoryId: 'cat-salary',
      date: `${previousMonth}-25`,
      note: 'Salary',
    },
  ]

  const recurringTemplates: RecurringTemplate[] = [
    {
      id: 'sample-rec-1',
      name: 'Salary',
      type: 'income',
      amount: 2_850_000,
      categoryId: 'cat-salary',
      dayOfMonth: 25,
      active: true,
    },
    {
      id: 'sample-rec-2',
      name: 'Rent',
      type: 'expense',
      amount: 1_250_000,
      categoryId: 'cat-housing',
      dayOfMonth: 1,
      active: true,
    },
  ]

  const savingsGoals: SavingsGoal[] = [
    {
      id: 'sample-goal-1',
      name: 'Emergency fund',
      targetAmount: 5_000_000,
      targetDate: `${currentMonth.slice(0, 4)}-${String(
        Math.min(12, Number(currentMonth.slice(5, 7)) + 6),
      ).padStart(2, '0')}-01`,
      savedAmount: 1_250_000,
      createdAt: `${previousMonth}-01`,
    },
    {
      id: 'sample-goal-2',
      name: 'Summer trip',
      targetAmount: 1_800_000,
      targetDate: `${currentMonth.slice(0, 4)}-${String(
        Math.min(12, Number(currentMonth.slice(5, 7)) + 4),
      ).padStart(2, '0')}-01`,
      savedAmount: 450_000,
      createdAt: `${previousMonth}-01`,
    },
  ]

  const budgetLimits: BudgetLimit[] = [
    { categoryId: 'cat-food', monthlyAmount: 400_000 },
    { categoryId: 'cat-dining', monthlyAmount: 60_000 },
    { categoryId: 'cat-transport', monthlyAmount: 80_000 },
    { categoryId: 'cat-shopping', monthlyAmount: 150_000 },
    { categoryId: 'cat-fun', monthlyAmount: 100_000 },
  ]

  const categories: Category[] = DEFAULT_CATEGORIES.map((category) => ({ ...category }))

  return {
    settings: { ...DEFAULT_SETTINGS, onboardingComplete: true },
    categories,
    transactions,
    recurringTemplates,
    savingsGoals,
    budgetLimits,
  }
}