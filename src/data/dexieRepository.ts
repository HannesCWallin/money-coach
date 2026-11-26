import Dexie, { type Table } from 'dexie'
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
import { createEmptyAppData } from './sampleData'
import type { Repository } from './repository'

interface SettingsRecord extends Settings {
  id: string
}

class MoneyCoachDatabase extends Dexie {
  settings!: Table<SettingsRecord, string>
  categories!: Table<Category, string>
  transactions!: Table<Transaction, string>
  recurringTemplates!: Table<RecurringTemplate, string>
  savingsGoals!: Table<SavingsGoal, string>
  budgetLimits!: Table<BudgetLimit, string>

  constructor() {
    super('money-coach')
    this.version(1).stores({
      settings: 'id',
      categories: 'id, type',
      transactions: 'id, date, type, categoryId',
      recurringTemplates: 'id, type, active',
      savingsGoals: 'id',
      budgetLimits: 'categoryId',
    })
  }
}

const db = new MoneyCoachDatabase()

export class DexieRepository implements Repository {
  async load(): Promise<AppData> {
    const settings = await db.settings.get('app')
    if (!settings) {
      const initial = createEmptyAppData()
      await this.replaceAll(initial)
      return initial
    }

    const [categories, transactions, recurringTemplates, savingsGoals, budgetLimits] =
      await Promise.all([
        db.categories.toArray(),
        db.transactions.toArray(),
        db.recurringTemplates.toArray(),
        db.savingsGoals.toArray(),
        db.budgetLimits.toArray(),
      ])

    const { id: _id, ...appSettings } = settings
    const normalizedSettings = {
      ...appSettings,
      locale: appSettings.locale ?? 'sv-SE',
    }

    return {
      settings: normalizedSettings,
      categories,
      transactions,
      recurringTemplates,
      savingsGoals,
      budgetLimits,
    }
  }

  async saveSettings(settings: Settings): Promise<void> {
    await db.settings.put({ id: 'app', ...settings })
  }

  async saveCategory(category: Category): Promise<void> {
    await db.categories.put(category)
  }

  async deleteCategory(id: string): Promise<void> {
    await db.categories.delete(id)
  }

  async saveTransaction(transaction: Transaction): Promise<void> {
    await db.transactions.put(transaction)
  }

  async deleteTransaction(id: string): Promise<void> {
    await db.transactions.delete(id)
  }

  async saveRecurringTemplate(template: RecurringTemplate): Promise<void> {
    await db.recurringTemplates.put(template)
  }

  async deleteRecurringTemplate(id: string): Promise<void> {
    await db.recurringTemplates.delete(id)
  }

  async saveSavingsGoal(goal: SavingsGoal): Promise<void> {
    await db.savingsGoals.put(goal)
  }

  async deleteSavingsGoal(id: string): Promise<void> {
    await db.savingsGoals.delete(id)
  }

  async saveBudgetLimit(limit: BudgetLimit): Promise<void> {
    await db.budgetLimits.put(limit)
  }

  async deleteBudgetLimit(categoryId: string): Promise<void> {
    await db.budgetLimits.delete(categoryId)
  }

  async replaceAll(data: AppData): Promise<void> {
    await db.transaction(
      'rw',
      [db.settings, db.categories, db.transactions, db.recurringTemplates, db.savingsGoals, db.budgetLimits],
      async () => {
        await Promise.all([
          db.settings.clear(),
          db.categories.clear(),
          db.transactions.clear(),
          db.recurringTemplates.clear(),
          db.savingsGoals.clear(),
          db.budgetLimits.clear(),
        ])
        await db.settings.put({ id: 'app', ...data.settings })
        await db.categories.bulkPut(data.categories)
        await db.transactions.bulkPut(data.transactions)
        await db.recurringTemplates.bulkPut(data.recurringTemplates)
        await db.savingsGoals.bulkPut(data.savingsGoals)
        await db.budgetLimits.bulkPut(data.budgetLimits)
      },
    )
  }

  async clear(): Promise<void> {
    await this.replaceAll(createEmptyAppData())
  }

  async exportBackup(): Promise<BackupData> {
    const data = await this.load()
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      ...data,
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

export const repository: Repository = new DexieRepository()