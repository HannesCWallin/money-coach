import { Link } from 'react-router-dom'
import { useData } from '../../app/DataContext'
import { Badge, Button, Card, EmptyState, PageHeader, ProgressBar } from '../../components/ui'
import { budgetMonthRange, formatDate, monthLabel } from '../../domain/date'
import { budgetSummary } from '../../domain/budget'
import { formatMoney } from '../../domain/money'
import { generateInsights } from '../../domain/coach'
import { goalProjection, goalStatus } from '../../domain/savings'
import { categoryName } from '../../domain/categories'
import { recurringOccurrences } from '../../domain/recurring'
import { monthKey } from '../../domain/date'

export function DashboardPage() {
  const { data } = useData()
  const range = budgetMonthRange(new Date(), data.settings.budgetMonthStartDay)
  const summary = budgetSummary(
    data.transactions,
    data.budgetLimits,
    range.start,
    range.end,
  )
  const insights = generateInsights(data)
  const topInsight = insights[0]
  const money = (amount: number) => formatMoney(amount, data.settings.currency, data.settings.locale)
  const currentMonth = monthKey()
  const recurring = recurringOccurrences(data.recurringTemplates, currentMonth)
  const expenseCategories = data.categories
    .filter((category) => category.type === 'expense')
    .map((category) => ({
      category,
      spent: summary.categorySpend[category.id] ?? 0,
    }))
    .filter((item) => item.spent > 0)
    .sort((a, b) => b.spent - a.spent)

  if (data.transactions.length === 0 && data.savingsGoals.length === 0) {
    return (
      <>
        <PageHeader
          title="Dashboard"
          subtitle="A calm view of this month and your next step."
        />
        <EmptyState
          title="Your overview starts here"
          message="Add your first transaction or create a savings goal. The coach will use your own data to suggest a next step."
          action={
            <div className="button-row">
              <Link className="button button-primary" to="/transactions">
                Add a transaction
              </Link>
              <Link className="button button-secondary" to="/goals">
                Create a goal
              </Link>
            </div>
          }
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`${monthLabel(range.key)} · ${formatDate(range.start, data.settings.dateFormat)} – ${formatDate(range.end, data.settings.dateFormat)}`}
        action={
          <Button variant="secondary">
            <Link to="/transactions">Add transaction</Link>
          </Button>
        }
      />

      <div className="dashboard-grid">
        <Card className="summary-card">
          <p className="eyebrow">This month</p>
          <div className="summary-row">
            <div>
              <span className="summary-label">Income</span>
              <strong>{money(summary.income)}</strong>
            </div>
            <div>
              <span className="summary-label">Expenses</span>
              <strong>{money(summary.expenses)}</strong>
            </div>
          </div>
          <div className="summary-total">
            <span className="summary-label">Left to spend</span>
            <strong className={summary.remaining < 0 ? 'negative' : ''}>
              {money(summary.remaining)}
            </strong>
          </div>
        </Card>

        <Card className="coach-card">
          <div className="card-heading">
            <p className="eyebrow">Coach</p>
            <Badge tone={topInsight?.tone === 'warning' ? 'warning' : 'positive'}>
              {topInsight?.tone === 'warning' ? 'Worth a look' : 'On track'}
            </Badge>
          </div>
          <h2>{topInsight?.title ?? 'No insights yet'}</h2>
          <p>{topInsight?.message ?? 'Add data to get a useful next step.'}</p>
          <Button variant="ghost">
            <Link to="/coach">See all insights</Link>
          </Button>
        </Card>

        <Card>
          <div className="card-heading">
            <h2>Spending by category</h2>
            <Link className="text-link" to="/budget">
              Budget
            </Link>
          </div>
          {expenseCategories.length === 0 ? (
            <p className="muted">No expenses recorded in this budget month yet.</p>
          ) : (
            <ul className="category-list">
              {expenseCategories.slice(0, 5).map(({ category, spent }) => {
                const limit = data.budgetLimits.find(
                  (item) => item.categoryId === category.id,
                )
                const ratio = limit ? spent / limit.monthlyAmount : 0
                const state = ratio > 1 ? 'over' : ratio >= 0.8 ? 'warning' : 'safe'
                return (
                  <li key={category.id}>
                    <div className="list-row">
                      <span>{category.name}</span>
                      <strong>{money(spent)}</strong>
                    </div>
                    {limit ? (
                      <ProgressBar
                        value={spent}
                        max={limit.monthlyAmount}
                        state={state}
                        label={`${category.name} budget usage`}
                      />
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="card-heading">
            <h2>Savings goals</h2>
            <Link className="text-link" to="/goals">
              View all
            </Link>
          </div>
          {data.savingsGoals.length === 0 ? (
            <p className="muted">No goals yet. A small goal is a good start.</p>
          ) : (
            <ul className="goal-list">
              {data.savingsGoals.slice(0, 3).map((goal) => {
                const projection = goalProjection(goal, range.start, 0)
                const status = goalStatus(
                  goal,
                  projection.monthlyNeeded,
                  range.start,
                )
                return (
                  <li key={goal.id}>
                    <div className="list-row">
                      <span>{goal.name}</span>
                      <strong>
                        {money(goal.savedAmount)} / {money(goal.targetAmount)}
                      </strong>
                    </div>
                    <ProgressBar
                      value={goal.savedAmount}
                      max={goal.targetAmount}
                      label={`${goal.name} progress`}
                    />
                    <div className="list-meta">
                      <span>
                        {projection.monthlyNeeded > 0
                          ? `${money(projection.monthlyNeeded)}/mo needed`
                          : 'Goal reached'}
                      </span>
                      <Badge
                        tone={
                          status.state === 'behind'
                            ? 'warning'
                            : status.state === 'ahead'
                              ? 'positive'
                              : 'neutral'
                        }
                      >
                        {status.state === 'on-track'
                          ? 'On track'
                          : status.state === 'ahead'
                            ? 'Ahead'
                            : 'Behind'}
                      </Badge>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="card-heading">
            <h2>Recurring this month</h2>
            <Link className="text-link" to="/transactions">
              Manage
            </Link>
          </div>
          {recurring.length === 0 ? (
            <p className="muted">No active recurring templates.</p>
          ) : (
            <ul className="simple-list">
              {recurring.slice(0, 4).map((occurrence) => (
                <li key={occurrence.template.id}>
                  <div className="list-row">
                    <span>{occurrence.template.name}</span>
                    <strong>{money(occurrence.template.amount)}</strong>
                  </div>
                  <span className="list-meta">
                    {formatDate(occurrence.date, data.settings.dateFormat)} ·{' '}
                    {categoryName(data.categories, occurrence.template.categoryId)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}