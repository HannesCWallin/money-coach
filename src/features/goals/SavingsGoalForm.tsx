import { useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Field, Modal } from '../../components/ui'
import { todayIso } from '../../domain/date'
import { parseAmountToMinor } from '../../domain/money'
import {
  validateAmount,
  validateGoalTargetDate,
  validateRequired,
} from '../../domain/validation'
import type { SavingsGoal } from '../../domain/types'

export function SavingsGoalForm({
  open,
  onClose,
  goal,
}: {
  open: boolean
  onClose: () => void
  goal?: SavingsGoal
}) {
  const { saveSavingsGoal } = useData()
  const [name, setName] = useState(goal?.name ?? '')
  const [targetAmount, setTargetAmount] = useState(
    goal ? String(goal.targetAmount / 100) : '',
  )
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? '')
  const [savedAmount, setSavedAmount] = useState(
    goal ? String(goal.savedAmount / 100) : '0',
  )
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setError(null)
    const nameCheck = validateRequired(name, 'Goal name')
    if (!nameCheck.valid) return setError(nameCheck.error ?? 'Goal name is required.')
    const targetMinor = parseAmountToMinor(targetAmount)
    const targetCheck = validateAmount(targetMinor ?? 0, 'Target amount')
    if (!targetCheck.valid) return setError(targetCheck.error ?? 'Invalid target amount.')
    const savedMinor = parseAmountToMinor(savedAmount)
    if (savedMinor === null || savedMinor < 0) {
      return setError('Saved amount must be zero or greater.')
    }
    const dateCheck = validateGoalTargetDate(targetDate, new Date(`${todayIso()}T00:00:00`))
    if (!dateCheck.valid) return setError(dateCheck.error ?? 'Invalid target date.')

    setBusy(true)
    await saveSavingsGoal({
      id: goal?.id ?? crypto.randomUUID(),
      name: name.trim(),
      targetAmount: targetMinor!,
      targetDate,
      savedAmount: savedMinor!,
      createdAt: goal?.createdAt ?? todayIso(),
    })
    setBusy(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={goal ? 'Edit savings goal' : 'Create savings goal'}
    >
      <div className="form-stack">
        <Field label="Goal name">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Emergency fund"
          />
        </Field>
        <Field label="Target amount">
          <input
            inputMode="decimal"
            value={targetAmount}
            onChange={(event) => setTargetAmount(event.target.value)}
            placeholder="50 000"
          />
        </Field>
        <Field label="Target date">
          <input
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
          />
        </Field>
        <Field label="Already saved">
          <input
            inputMode="decimal"
            value={savedAmount}
            onChange={(event) => setSavedAmount(event.target.value)}
            placeholder="0"
          />
        </Field>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="button-row">
          <Button onClick={() => void submit()} disabled={busy}>
            {busy ? 'Saving…' : 'Save goal'}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  )
}