import { useMemo, useState } from 'react'
import { useData } from '../../app/DataContext'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
} from '../../components/ui'
import { formatDate, monthKey } from '../../domain/date'
import { formatMoney } from '../../domain/money'
import { categoryName } from '../../domain/categories'
import { recurringOccurrences, transactionFromRecurring } from '../../domain/recurring'
import type { RecurringTemplate, Transaction } from '../../domain/types'
import { TransactionForm } from './TransactionForm'
import { RecurringForm } from './RecurringForm'
import { CategoryManager } from './CategoryManager'

export function TransactionsPage() {
  const {
    data,
    deleteTransaction,
    deleteRecurringTemplate,
    saveTransaction,
  } = useData()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [transactionFormOpen, setTransactionFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction>()
  const [recurringFormOpen, setRecurringFormOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<RecurringTemplate>()
  const [busy, setBusy] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return data.transactions
      .filter((transaction) => {
        if (typeFilter !== 'all' && transaction.type !== typeFilter) return false
        if (
          categoryFilter !== 'all' &&
          transaction.categoryId !== categoryFilter
        ) {
          return false
        }
        if (!query) return true
        const category = categoryName(data.categories, transaction.categoryId)
        return (
          transaction.note.toLowerCase().includes(query) ||
          category.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [categoryFilter, data.categories, data.transactions, search, typeFilter])

  const recurring = recurringOccurrences(data.recurringTemplates, monthKey())
  const money = (amount: number) => formatMoney(amount, data.settings.currency, data.settings.locale)

  const addRecurringToMonth = async () => {
    setBusy(true)
    for (const occurrence of recurring) {
      const exists = data.transactions.some(
        (transaction) =>
          transaction.recurringTemplateId === occurrence.template.id &&
          transaction.date === occurrence.date,
      )
      if (exists) continue
      await saveTransaction(transactionFromRecurring(occurrence, crypto.randomUUID()))
    }
    setBusy(false)
  }

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="Record what comes in and goes out. Search, filter, and keep it tidy."
        action={
          <div className="button-row">
            <Button
              onClick={() => {
                setEditingTransaction(undefined)
                setTransactionFormOpen(true)
              }}
            >
              Add transaction
            </Button>
            <CategoryManager />
          </div>
        }
      />

      <Card>
        <div className="filters">
          <label className="field">
            <span className="field-label">Search</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search notes or categories"
            />
          </label>
          <label className="field">
            <span className="field-label">Type</span>
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>
          <label className="field">
            <span className="field-label">Category</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All categories</option>
              {data.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={data.transactions.length === 0 ? 'No transactions yet' : 'No matches'}
            message={
              data.transactions.length === 0
                ? 'Add your first transaction to start seeing your month clearly.'
                : 'Try a different search or clear the filters.'
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="transaction-table">
              <caption className="sr-only">Transactions</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Note</th>
                  <th scope="col">Category</th>
                  <th scope="col" className="align-right">
                    Amount
                  </th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.date, data.settings.dateFormat)}</td>
                    <td>
                      <span className="transaction-note">{transaction.note}</span>
                      <Badge tone={transaction.type === 'income' ? 'positive' : 'neutral'}>
                        {transaction.type}
                      </Badge>
                    </td>
                    <td>{categoryName(data.categories, transaction.categoryId)}</td>
                    <td className="align-right">
                      <strong className={transaction.type === 'income' ? 'positive' : ''}>
                        {transaction.type === 'income' ? '+' : '−'}
                        {money(transaction.amount)}
                      </strong>
                    </td>
                    <td>
                      <div className="row-actions">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setEditingTransaction(transaction)
                            setTransactionFormOpen(true)
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            if (window.confirm('Delete this transaction?')) {
                              void deleteTransaction(transaction.id)
                            }
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <div className="card-heading">
          <div>
            <h2>Recurring templates</h2>
            <p className="muted">
              Templates for rent, salary, and other repeating items. Add them to
              the current month when you are ready.
            </p>
          </div>
          <div className="button-row">
            <Button
              variant="secondary"
              onClick={() => {
                setEditingTemplate(undefined)
                setRecurringFormOpen(true)
              }}
            >
              Add template
            </Button>
            <Button variant="secondary" onClick={() => void addRecurringToMonth()} disabled={busy}>
              {busy ? 'Adding…' : 'Add due to this month'}
            </Button>
          </div>
        </div>

        {data.recurringTemplates.length === 0 ? (
          <p className="muted">No recurring templates yet.</p>
        ) : (
          <ul className="simple-list">
            {data.recurringTemplates.map((template) => (
              <li key={template.id}>
                <div className="list-row">
                  <div>
                    <strong>{template.name}</strong>
                    <span className="list-meta">
                      {money(template.amount)} · day {template.dayOfMonth} ·{' '}
                      {categoryName(data.categories, template.categoryId)}
                    </span>
                  </div>
                  <div className="row-actions">
                    <Badge tone={template.active ? 'positive' : 'neutral'}>
                      {template.active ? 'Active' : 'Paused'}
                    </Badge>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setEditingTemplate(template)
                        setRecurringFormOpen(true)
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (window.confirm('Delete this recurring template?')) {
                          void deleteRecurringTemplate(template.id)
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <TransactionForm
        open={transactionFormOpen}
        transaction={editingTransaction}
        onClose={() => setTransactionFormOpen(false)}
      />
      <RecurringForm
        open={recurringFormOpen}
        template={editingTemplate}
        onClose={() => setRecurringFormOpen(false)}
      />
    </>
  )
}