import { useEffect, useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Field, Modal } from '../../components/ui'
import { parseAmountToMinor } from '../../domain/money'
import { todayIso } from '../../domain/date'
import { validateAmount, validateRequired } from '../../domain/validation'
import type { Transaction, TransactionType } from '../../domain/types'

export function TransactionForm({
  open,
  onClose,
  transaction,
}: {
  open: boolean
  onClose: () => void
  transaction?: Transaction
}) {
  const { data, saveTransaction } = useData()
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(todayIso())
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setType(transaction?.type ?? 'expense')
    setAmount(transaction ? String(transaction.amount / 100) : '')
    setCategoryId(transaction?.categoryId ?? '')
    setDate(transaction?.date ?? todayIso())
    setNote(transaction?.note ?? '')
    setError(null)
  }, [open, transaction])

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
    const noteCheck = validateRequired(note, 'Note')
    if (!noteCheck.valid) return setError(noteCheck.error ?? 'Note is required.')
    if (!categoryId) return setError('Choose a category.')

    setBusy(true)
    await saveTransaction({
      id: transaction?.id ?? crypto.randomUUID(),
      type,
      amount: amountMinor!,
      categoryId,
      date,
      note: note.trim(),
      recurringTemplateId: transaction?.recurringTemplateId,
    })
    setBusy(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={transaction ? 'Edit transaction' : 'Add transaction'}>
      <div className="form-stack">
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
            placeholder="250"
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
        <Field label="Date">
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Field label="Note">
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Groceries"
          />
        </Field>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="button-row">
          <Button onClick={() => void submit()} disabled={busy}>
            {busy ? 'Saving…' : 'Save transaction'}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  )
}