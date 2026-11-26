import { useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Field, Modal } from '../../components/ui'
import { validateRequired } from '../../domain/validation'
import type { Category, TransactionType } from '../../domain/types'

export function CategoryManager() {
  const { data, saveCategory, deleteCategory } = useData()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState<TransactionType>('expense')
  const [error, setError] = useState<string | null>(null)

  const add = async () => {
    setError(null)
    const check = validateRequired(name, 'Category name')
    if (!check.valid) return setError(check.error ?? 'Category name is required.')
    const duplicate = data.categories.some(
      (category) => category.name.toLowerCase() === name.trim().toLowerCase(),
    )
    if (duplicate) return setError('A category with that name already exists.')

    const category: Category = {
      id: crypto.randomUUID(),
      name: name.trim(),
      type,
      builtIn: false,
    }
    await saveCategory(category)
    setName('')
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Manage categories
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Categories">
        <div className="form-stack">
          <div className="category-manager">
            {data.categories.map((category) => (
              <div className="list-row" key={category.id}>
                <span>
                  {category.name}
                  <span className="list-meta"> · {category.type}</span>
                </span>
                {category.builtIn ? (
                  <span className="muted">Built-in</span>
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() => void deleteCategory(category.id)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            ))}
          </div>
          <div className="form-grid">
            <Field label="New category name">
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Pets"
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
          </div>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="button-row">
            <Button onClick={() => void add()}>Add category</Button>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}