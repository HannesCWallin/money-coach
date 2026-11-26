import { useState } from 'react'
import { useData } from '../../app/DataContext'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  ProgressBar,
} from '../../components/ui'
import { formatDate, todayIso } from '../../domain/date'
import { formatMoney, parseAmountToMinor } from '../../domain/money'
import { goalProjection, goalStatus, whatIfGoal } from '../../domain/savings'
import type { SavingsGoal } from '../../domain/types'
import { SavingsGoalForm } from './SavingsGoalForm'

export function SavingsGoalsPage() {
  const { data, deleteSavingsGoal } = useData()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<SavingsGoal>()
  const [activeWhatIfGoal, setActiveWhatIfGoal] = useState<SavingsGoal>()
  const [whatIfAmount, setWhatIfAmount] = useState('')
  const [whatIfDate, setWhatIfDate] = useState('')
  const money = (amount: number) => formatMoney(amount, data.settings.currency, data.settings.locale)
  const today = todayIso()

  const openFor = (goal?: SavingsGoal) => {
    setEditing(goal)
    setOpen(true)
  }

  const openWhatIf = (goal: SavingsGoal) => {
    const projection = goalProjection(goal, today, 0)
    setActiveWhatIfGoal(goal)
    setWhatIfAmount(String(projection.monthlyNeeded / 100 || 0))
    setWhatIfDate(goal.targetDate)
  }

  const whatIfMinor = parseAmountToMinor(whatIfAmount) ?? 0
  const whatIfGoalVariant: SavingsGoal | undefined = activeWhatIfGoal
    ? { ...activeWhatIfGoal, targetDate: whatIfDate || activeWhatIfGoal.targetDate }
    : undefined
  const whatIfProjection = whatIfGoalVariant
    ? whatIfGoal(whatIfGoalVariant, today, whatIfMinor)
    : null
  const originalProjection = activeWhatIfGoal
    ? goalProjection(activeWhatIfGoal, today, 0)
    : null

  return (
    <>
      <PageHeader
        title="Savings goals"
        subtitle="Name what you are saving for, set a date, and see the monthly pace."
        action={<Button onClick={() => openFor()}>New goal</Button>}
      />

      {data.savingsGoals.length === 0 ? (
        <EmptyState
          title="No savings goals yet"
          message="Start with one small goal. The app will calculate what it takes to get there."
          action={<Button onClick={() => openFor()}>Create a goal</Button>}
        />
      ) : (
        <div className="goal-grid">
          {data.savingsGoals.map((goal) => {
            const projection = goalProjection(goal, today, 0)
            const status = goalStatus(goal, projection.monthlyNeeded, today)
            const state = status.state === 'behind' ? 'warning' : status.state === 'ahead' ? 'positive' : 'neutral'
            return (
              <Card key={goal.id} className="goal-card">
                <div className="card-heading">
                  <h2>{goal.name}</h2>
                  <Badge tone={state}>
                    {status.state === 'on-track'
                      ? 'On track'
                      : status.state === 'ahead'
                        ? 'Ahead'
                        : 'Behind'}
                  </Badge>
                </div>
                <div className="goal-amount">
                  <strong>{money(goal.savedAmount)}</strong>
                  <span>of {money(goal.targetAmount)}</span>
                </div>
                <ProgressBar
                  value={goal.savedAmount}
                  max={goal.targetAmount}
                  label={`${goal.name} progress`}
                />
                <dl className="goal-facts">
                  <div>
                    <dt>Target date</dt>
                    <dd>{formatDate(goal.targetDate, data.settings.dateFormat)}</dd>
                  </div>
                  <div>
                    <dt>Monthly needed</dt>
                    <dd>
                      {projection.monthlyNeeded > 0
                        ? money(projection.monthlyNeeded)
                        : 'Goal reached'}
                    </dd>
                  </div>
                  <div>
                    <dt>Projected</dt>
                    <dd>
                      {projection.projectedDate
                        ? formatDate(projection.projectedDate, data.settings.dateFormat)
                        : 'No plan yet'}
                    </dd>
                  </div>
                  <div>
                    <dt>Plan status</dt>
                    <dd>
                      {status.state === 'behind'
                        ? `${money(Math.abs(status.difference))} behind`
                        : status.state === 'ahead'
                          ? `${money(status.difference)} ahead`
                          : 'On pace'}
                    </dd>
                  </div>
                </dl>
                <div className="button-row">
                  <Button variant="secondary" onClick={() => openWhatIf(goal)}>
                    What if
                  </Button>
                  <Button variant="ghost" onClick={() => openFor(goal)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      if (window.confirm('Delete this savings goal?')) {
                        void deleteSavingsGoal(goal.id)
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <SavingsGoalForm
        key={editing?.id ?? 'new'}
        open={open}
        goal={editing}
        onClose={() => setOpen(false)}
      />

      {activeWhatIfGoal && whatIfProjection && originalProjection ? (
        <Card className="what-if-card">
          <div className="card-heading">
            <h2>What if: {activeWhatIfGoal.name}</h2>
            <Button variant="ghost" onClick={() => setActiveWhatIfGoal(undefined)}>
              Close
            </Button>
          </div>
          <div className="form-grid">
            <label className="field">
              <span className="field-label">Monthly amount</span>
              <input
                inputMode="decimal"
                value={whatIfAmount}
                onChange={(event) => setWhatIfAmount(event.target.value)}
              />
            </label>
            <label className="field">
              <span className="field-label">Target date</span>
              <input
                type="date"
                value={whatIfDate}
                onChange={(event) => setWhatIfDate(event.target.value)}
              />
            </label>
          </div>
          <div className="what-if-result">
            <p>
              With {money(whatIfMinor)} per month you reach the goal in{' '}
              <strong>
                {whatIfProjection.monthsRemaining}{' '}
                {whatIfProjection.monthsRemaining === 1 ? 'month' : 'months'}
              </strong>
              {whatIfProjection.projectedDate
                ? `, around ${formatDate(whatIfProjection.projectedDate, data.settings.dateFormat)}`
                : ''}
              .
            </p>
            <p className="muted">
              Current plan: {money(originalProjection.monthlyNeeded)} per month
              {originalProjection.projectedDate
                ? `, around ${formatDate(originalProjection.projectedDate, data.settings.dateFormat)}`
                : ''}
              .
            </p>
          </div>
        </Card>
      ) : null}
    </>
  )
}