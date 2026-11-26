import { useEffect, useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Field, Modal } from '../../components/ui'
import { parseAmountToMinor } from '../../domain/money'
import { validateAmount, validateDayOfMonth, validateRequired } from '../../domain/validation'
import type { RecurringTemplate, TransactionType } from '../../domain/types'

export function RecurringForm({
  open,
  onClose,
  template,
}: {
  open: boolean
  onClose: () => void
  template?: RecurringTemplate
}) {
  const { data, saveRecurringTemplate } = useData()
  const [name, setName] = useState('')
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [day, setDay] = useState('1')
  const [active, setActive] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(template?.name ?? '')
    setType(template?.type ?? 'expense')
    setAmount(template ? String(template.amount / 100) : '')
    setCategoryId(template?.categoryId ?? '')
    setDay(String(template?.dayOfMonth ?? 1))
    setActive(template?.active ?? true)
    setError(null)
  }, [open, template])

  const categories = data.categories.filter((category) => category.type === type)

  useEffect(() => {
    if (categories.length > 0 && !categories.some((item) => item.id === categoryId)) {
      setCategoryId(categories[0].id)
    }
  }, [categoryId, categories, type])

  const submit = async () => {
    setError(null)
    const amountMinor = parseAmountToMinor(amount)
    const amountCheck = validateAmount(amountMinor ?? 0)
    if (!amountCheck.valid) return setError(amountCheck.error ?? 'Invalid amount.')
    const nameCheck = validateRequired(name, 'Name')
    if (!nameCheck.valid) return setError(nameCheck.error ?? 'Name is required.')
    const dayCheck = validateDayOfMonth(Number(day))
    if (!dayCheck.valid) return setError(dayCheck.error ?? 'Invalid day.')
    if (!categoryId) return setError('Choose a category.')

    setBusy(true)
    await saveRecurringTemplate({
      id: template?.id ?? crypto.randomUUID(),
      name: name.trim(),
      type,
      amount: amountMinor!,
      categoryId,
      dayOfMonth: Number(day),
      active,
    })
    setBusy(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={template ? 'Edit recurring template' : 'Add recurring template'}
    >
      <div className="form-stack">
        <Field label="Name">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Rent"
          />
        </Field>
        <Field label="Type">
          <select
            value={type}
            onChange={(event) => setType(event.target.value as TransactionType)}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </Field>
        <Field label="Amount">
          <input
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="12 500"
          />
        </Field>
        <Field label="Category">
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Day of month">
          <input
            type="number"
            min={1}
            max={28}
            value={day}
            onChange={(event) => setDay(event.target.value)}
          />
        </Field>
        <Field label="Status">
          <select
            value={active ? 'active' : 'paused'}
            onChange={(event) => setActive(event.target.value === 'active')}
          >
            <option value="active">Active</option>
            <option value="paused">Paused</option>
          </select>
        </Field>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="button-row">
          <Button onClick={() => void submit()} disabled={busy}>
            {busy ? 'Saving…' : 'Save template'}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  )
}