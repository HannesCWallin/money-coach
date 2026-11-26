import Dexie from 'dexie'
import type { AppData, BackupData } from '../domain/types'
import type { Repository } from './repository'
import { createEmptyAppData } from './sampleData'

interface MemoryState {
  data: AppData
}

export class MemoryRepository implements Repository {
  private state: MemoryState = { data: createEmptyAppData() }

  async load(): Promise<AppData> {
    return structuredClone(this.state.data)
  }

  async saveSettings(settings: AppData['settings']): Promise<void> {
    this.state.data.settings = settings
  }

  async saveCategory(category: AppData['categories'][number]): Promise<void> {
    const index = this.state.data.categories.findIndex((item) => item.id === category.id)
    if (index >= 0) this.state.data.categories[index] = category
    else this.state.data.categories.push(category)
  }

  async deleteCategory(id: string): Promise<void> {
    this.state.data.categories = this.state.data.categories.filter((item) => item.id !== id)
  }

  async saveTransaction(transaction: AppData['transactions'][number]): Promise<void> {
    const index = this.state.data.transactions.findIndex((item) => item.id === transaction.id)
    if (index >= 0) this.state.data.transactions[index] = transaction
    else this.state.data.transactions.push(transaction)
  }

  async deleteTransaction(id: string): Promise<void> {
    this.state.data.transactions = this.state.data.transactions.filter((item) => item.id !== id)
  }

  async saveRecurringTemplate(
    template: AppData['recurringTemplates'][number],
  ): Promise<void> {
    const index = this.state.data.recurringTemplates.findIndex((item) => item.id === template.id)
    if (index >= 0) this.state.data.recurringTemplates[index] = template
    else this.state.data.recurringTemplates.push(template)
  }

  async deleteRecurringTemplate(id: string): Promise<void> {
    this.state.data.recurringTemplates = this.state.data.recurringTemplates.filter(
      (item) => item.id !== id,
    )
  }

  async saveSavingsGoal(goal: AppData['savingsGoals'][number]): Promise<void> {
    const index = this.state.data.savingsGoals.findIndex((item) => item.id === goal.id)
    if (index >= 0) this.state.data.savingsGoals[index] = goal
    else this.state.data.savingsGoals.push(goal)
  }

  async deleteSavingsGoal(id: string): Promise<void> {
    this.state.data.savingsGoals = this.state.data.savingsGoals.filter((item) => item.id !== id)
  }

  async saveBudgetLimit(limit: AppData['budgetLimits'][number]): Promise<void> {
    const index = this.state.data.budgetLimits.findIndex(
      (item) => item.categoryId === limit.categoryId,
    )
    if (index >= 0) this.state.data.budgetLimits[index] = limit
    else this.state.data.budgetLimits.push(limit)
  }

  async deleteBudgetLimit(categoryId: string): Promise<void> {
    this.state.data.budgetLimits = this.state.data.budgetLimits.filter(
      (item) => item.categoryId !== categoryId,
    )
  }

  async replaceAll(data: AppData): Promise<void> {
    this.state.data = structuredClone(data)
  }

  async clear(): Promise<void> {
    this.state.data = createEmptyAppData()
  }

  async exportBackup(): Promise<BackupData> {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      ...structuredClone(this.state.data),
    }
  }

  async importBackup(backup: BackupData): Promise<void> {
    await this.replaceAll({
      settings: { ...backup.settings, locale: backup.settings.locale ?? 'sv-SE' },
      categories: backup.categories,
      transactions: backup.transactions,
      recurringTemplates: backup.recurringTemplates,
      savingsGoals: backup.savingsGoals,
      budgetLimits: backup.budgetLimits,
    })
  }
}

export function isDexieAvailable(): boolean {
  return typeof indexedDB !== 'undefined' && Dexie !== undefined
}