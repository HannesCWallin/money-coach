import { useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Card, Field, Modal, PageHeader, ProgressBar } from '../../components/ui'
import { budgetMonthRange, formatDate, monthLabel } from '../../domain/date'
import { budgetSummary } from '../../domain/budget'
import { formatMoney, parseAmountToMinor } from '../../domain/money'
import { validateAmount } from '../../domain/validation'
import type { BudgetLimit } from '../../domain/types'

export function BudgetPage() {
  const { data, saveBudgetLimit, deleteBudgetLimit } = useData()
  const range = budgetMonthRange(new Date(), data.settings.budgetMonthStartDay)
  const summary = budgetSummary(
    data.transactions,
    data.budgetLimits,
    range.start,
    range.end,
  )
  const [open, setOpen] = useState(false)
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const money = (value: number) => formatMoney(value, data.settings.currency, data.settings.locale)
  const expenseCategories = data.categories.filter(
    (category) => category.type === 'expense',
  )

  const openFor = (limit?: BudgetLimit) => {
    setCategoryId(limit?.categoryId ?? expenseCategories[0]?.id ?? '')
    setAmount(limit ? String(limit.monthlyAmount / 100) : '')
    setError(null)
    setOpen(true)
  }

  const submit = async () => {
    setError(null)
    const amountMinor = parseAmountToMinor(amount)
    const check = validateAmount(amountMinor ?? 0, 'Budget amount')
    if (!check.valid) return setError(check.error ?? 'Invalid budget amount.')
    if (!categoryId) return setError('Choose a category.')

    setBusy(true)
    await saveBudgetLimit({ categoryId, monthlyAmount: amountMinor! })
    setBusy(false)
    setOpen(false)
  }

  return (
    <>
      <PageHeader
        title="Budget"
        subtitle={`${monthLabel(range.key)} · ${formatDate(range.start, data.settings.dateFormat)} – ${formatDate(range.end, data.settings.dateFormat)}`}
        action={<Button onClick={() => openFor()}>Set a budget</Button>}
      />

      <div className="budget-summary">
        <Card>
          <span className="summary-label">Income</span>
          <strong>{money(summary.income)}</strong>
        </Card>
        <Card>
          <span className="summary-label">Expenses</span>
          <strong>{money(summary.expenses)}</strong>
        </Card>
        <Card>
          <span className="summary-label">Left to spend</span>
          <strong className={summary.remaining < 0 ? 'negative' : ''}>
            {money(summary.remaining)}
          </strong>
        </Card>
      </div>

      <Card>
        <div className="card-heading">
          <h2>Category limits</h2>
          <p className="muted">
            A warning appears at 80% of a limit. The coach uses the same numbers.
          </p>
        </div>

        {data.budgetLimits.length === 0 ? (
          <p className="muted">
            No category budgets yet. Set one to see what is left in each area.
          </p>
        ) : (
          <ul className="budget-list">
            {summary.categoryStatus.map((status) => {
              const category = data.categories.find(
                (item) => item.id === status.categoryId,
              )
              return (
                <li key={status.categoryId}>
                  <div className="list-row">
                    <div>
                      <strong>{category?.name ?? 'Category'}</strong>
                      <span className="list-meta">
                        {money(status.spent)} of {money(status.limit)}
                      </span>
                    </div>
                    <div className="row-actions">
                      <span
                        className={
                          status.state === 'over'
                            ? 'negative'
                            : status.state === 'warning'
                              ? 'warning-text'
                              : 'positive'
                        }
                      >
                        {status.state === 'over'
                          ? `${money(Math.abs(status.remaining))} over`
                          : `${money(status.remaining)} left`}
                      </span>
                      <Button variant="ghost" onClick={() => openFor(data.budgetLimits.find((item) => item.categoryId === status.categoryId))}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          if (window.confirm('Remove this category budget?')) {
                            void deleteBudgetLimit(status.categoryId)
                          }
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                  <ProgressBar
                    value={status.spent}
                    max={status.limit}
                    state={status.state}
                    label={`${category?.name ?? 'Category'} budget usage`}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Set category budget">
        <div className="form-stack">
          <Field label="Category">
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              {expenseCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Monthly limit">
            <input
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="2 500"
            />
          </Field>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="button-row">
            <Button onClick={() => void submit()} disabled={busy}>
              {busy ? 'Saving…' : 'Save budget'}
            </Button>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}