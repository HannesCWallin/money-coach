import { useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Card, Field } from '../../components/ui'
import { parseAmountToMinor } from '../../domain/money'
import { validateAmount, validateGoalTargetDate, validateRequired } from '../../domain/validation'
import { todayIso } from '../../domain/date'
import type { Transaction } from '../../domain/types'

export function OnboardingPage() {
  const { data, updateSettings, saveTransaction, saveSavingsGoal, loadSampleData } =
    useData()
  const [income, setIncome] = useState('')
  const [fixedCosts, setFixedCosts] = useState('')
  const [goalName, setGoalName] = useState('')
  const [goalAmount, setGoalAmount] = useState('')
  const [goalDate, setGoalDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const incomeMinor = parseAmountToMinor(income)
  const fixedMinor = parseAmountToMinor(fixedCosts)
  const goalMinor = parseAmountToMinor(goalAmount)

  const submit = async () => {
    setError(null)

    const incomeCheck = validateAmount(incomeMinor ?? 0, 'Monthly income')
    if (!incomeCheck.valid) return setError(incomeCheck.error ?? 'Invalid income.')
    const fixedCheck = validateAmount(fixedMinor ?? 0, 'Fixed expenses')
    if (!fixedCheck.valid) return setError(fixedCheck.error ?? 'Invalid fixed expenses.')
    const nameCheck = validateRequired(goalName, 'Goal name')
    if (!nameCheck.valid) return setError(nameCheck.error ?? 'Goal name is required.')
    const goalCheck = validateAmount(goalMinor ?? 0, 'Goal amount')
    if (!goalCheck.valid) return setError(goalCheck.error ?? 'Invalid goal amount.')
    const dateCheck = validateGoalTargetDate(goalDate)
    if (!dateCheck.valid) return setError(dateCheck.error ?? 'Choose a target date for your goal.')

    setBusy(true)
    const now = todayIso()
    const salary: Transaction = {
      id: crypto.randomUUID(),
      type: 'income',
      amount: incomeMinor!,
      categoryId: data.categories.find((category) => category.id === 'cat-salary')!.id,
      date: now,
      note: 'Monthly income',
    }
    const fixed: Transaction = {
      id: crypto.randomUUID(),
      type: 'expense',
      amount: fixedMinor!,
      categoryId: data.categories.find((category) => category.id === 'cat-housing')!.id,
      date: now,
      note: 'Fixed expenses',
    }

    await saveTransaction(salary)
    await saveTransaction(fixed)
    await saveSavingsGoal({
      id: crypto.randomUUID(),
      name: goalName.trim(),
      targetAmount: goalMinor!,
      targetDate: goalDate,
      savedAmount: 0,
      createdAt: now,
    })
    await updateSettings({ ...data.settings, onboardingComplete: true })
    setBusy(false)
  }

  return (
    <div className="onboarding">
      <Card className="onboarding-card">
        <p className="eyebrow">Welcome</p>
        <h1>Let’s get a clear view of your money.</h1>
        <p className="onboarding-lead">
          Three quick steps. No judgement, no bank connection, and no data leaves
          this device.
        </p>

        <div className="form-stack">
          <Field label="Monthly income">
            <input
              inputMode="decimal"
              value={income}
              onChange={(event) => setIncome(event.target.value)}
              placeholder="28 500"
            />
          </Field>
          <Field label="Fixed expenses per month">
            <input
              inputMode="decimal"
              value={fixedCosts}
              onChange={(event) => setFixedCosts(event.target.value)}
              placeholder="12 500"
            />
          </Field>
          <Field label="First savings goal name">
            <input
              value={goalName}
              onChange={(event) => setGoalName(event.target.value)}
              placeholder="Emergency fund"
            />
          </Field>
          <Field label="Goal amount">
            <input
              inputMode="decimal"
              value={goalAmount}
              onChange={(event) => setGoalAmount(event.target.value)}
              placeholder="50 000"
            />
          </Field>
          <Field label="Target date">
            <input
              type="date"
              value={goalDate}
              onChange={(event) => setGoalDate(event.target.value)}
            />
          </Field>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="button-row">
            <Button onClick={() => void submit()} disabled={busy}>
              {busy ? 'Saving…' : 'Start my overview'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => void loadSampleData()}
              disabled={busy}
            >
              Explore with sample data
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}