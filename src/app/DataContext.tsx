import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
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
import { createSampleAppData } from '../data/sampleData'
import { repository } from '../data/dexieRepository'
import type { Repository } from '../data/repository'

interface DataContextValue {
  data: AppData
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  updateSettings: (settings: Settings) => Promise<void>
  saveTransaction: (transaction: Transaction) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  saveCategory: (category: Category) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  saveRecurringTemplate: (template: RecurringTemplate) => Promise<void>
  deleteRecurringTemplate: (id: string) => Promise<void>
  saveSavingsGoal: (goal: SavingsGoal) => Promise<void>
  deleteSavingsGoal: (id: string) => Promise<void>
  saveBudgetLimit: (limit: BudgetLimit) => Promise<void>
  deleteBudgetLimit: (categoryId: string) => Promise<void>
  loadSampleData: () => Promise<void>
  clearAllData: () => Promise<void>
  exportBackup: () => Promise<BackupData>
  importBackup: (backup: BackupData) => Promise<void>
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({
  children,
  repo = repository,
}: {
  children: ReactNode
  repo?: Repository
}) {
  const [data, setData] = useState<AppData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setError(null)
      const next = await repo.load()
      setData(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load your data.')
    } finally {
      setLoading(false)
    }
  }, [repo])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const run = useCallback(
    async (action: () => Promise<void>) => {
      try {
        setError(null)
        await action()
        await refresh()
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Something went wrong.')
      }
    },
    [refresh],
  )

  const value = useMemo<DataContextValue | null>(() => {
    if (!data) return null

    return {
      data,
      loading,
      error,
      refresh,
      updateSettings: (settings) => run(() => repo.saveSettings(settings)),
      saveTransaction: (transaction) => run(() => repo.saveTransaction(transaction)),
      deleteTransaction: (id) => run(() => repo.deleteTransaction(id)),
      saveCategory: (category) => run(() => repo.saveCategory(category)),
      deleteCategory: (id) => run(() => repo.deleteCategory(id)),
      saveRecurringTemplate: (template) =>
        run(() => repo.saveRecurringTemplate(template)),
      deleteRecurringTemplate: (id) => run(() => repo.deleteRecurringTemplate(id)),
      saveSavingsGoal: (goal) => run(() => repo.saveSavingsGoal(goal)),
      deleteSavingsGoal: (id) => run(() => repo.deleteSavingsGoal(id)),
      saveBudgetLimit: (limit) => run(() => repo.saveBudgetLimit(limit)),
      deleteBudgetLimit: (categoryId) => run(() => repo.deleteBudgetLimit(categoryId)),
      loadSampleData: () => run(() => repo.replaceAll(createSampleAppData())),
      clearAllData: () => run(() => repo.clear()),
      exportBackup: () => repo.exportBackup(),
      importBackup: (backup) => run(() => repo.importBackup(backup)),
    }
  }, [data, error, loading, refresh, repo, run])

  if (!value) {
    return (
      <div className="loading-screen" role="status">
        <p>{loading ? 'Loading your money coach…' : error ?? 'Unable to load data.'}</p>
        {!loading && error ? (
          <button type="button" onClick={() => void refresh()}>
            Try again
          </button>
        ) : null}
      </div>
    )
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used inside DataProvider')
  return context
}