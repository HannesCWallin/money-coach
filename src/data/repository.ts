import type {
  AppData,
  BackupData,
  BudgetLimit,
  Category,
  RecurringTemplate,
  SavingsGoal,
  Settings,
  Transaction,
} from '../domain/types'

export interface Repository {
  load(): Promise<AppData>
  saveSettings(settings: Settings): Promise<void>
  saveCategory(category: Category): Promise<void>
  deleteCategory(id: string): Promise<void>
  saveTransaction(transaction: Transaction): Promise<void>
  deleteTransaction(id: string): Promise<void>
  saveRecurringTemplate(template: RecurringTemplate): Promise<void>
  deleteRecurringTemplate(id: string): Promise<void>
  saveSavingsGoal(goal: SavingsGoal): Promise<void>
  deleteSavingsGoal(id: string): Promise<void>
  saveBudgetLimit(limit: BudgetLimit): Promise<void>
  deleteBudgetLimit(categoryId: string): Promise<void>
  replaceAll(data: AppData): Promise<void>
  clear(): Promise<void>
  exportBackup(): Promise<BackupData>
  importBackup(backup: BackupData): Promise<void>
}