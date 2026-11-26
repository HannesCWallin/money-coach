export type TransactionType = 'income' | 'expense'

export type ThemeMode = 'light' | 'dark' | 'system'

export type DateFormat = 'iso' | 'dmy' | 'mdy'

export interface Settings {
  currency: string
  budgetMonthStartDay: number
  theme: ThemeMode
  dateFormat: DateFormat
  locale: string
  onboardingComplete: boolean
}

export interface Category {
  id: string
  name: string
  type: TransactionType
  builtIn: boolean
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  date: string
  note: string
  recurringTemplateId?: string
}

export interface RecurringTemplate {
  id: string
  name: string
  type: TransactionType
  amount: number
  categoryId: string
  dayOfMonth: number
  active: boolean
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  targetDate: string
  savedAmount: number
  createdAt: string
}

export interface BudgetLimit {
  categoryId: string
  monthlyAmount: number
}

export interface BackupData {
  version: number
  exportedAt: string
  settings: Settings
  categories: Category[]
  transactions: Transaction[]
  recurringTemplates: RecurringTemplate[]
  savingsGoals: SavingsGoal[]
  budgetLimits: BudgetLimit[]
}

export interface AppData {
  settings: Settings
  categories: Category[]
  transactions: Transaction[]
  recurringTemplates: RecurringTemplate[]
  savingsGoals: SavingsGoal[]
  budgetLimits: BudgetLimit[]
}