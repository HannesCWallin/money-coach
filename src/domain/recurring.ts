import { clampDay } from './date'
import type { RecurringTemplate, Transaction, TransactionType } from './types'

export interface RecurringOccurrence {
  template: RecurringTemplate
  date: string
}

export function recurringForMonth(
  templates: RecurringTemplate[],
  monthKeyValue: string,
): RecurringTemplate[] {
  const [year, month] = monthKeyValue.split('-').map(Number)
  const lastDay = new Date(year, month, 0).getDate()

  return templates.filter((template) => {
    if (!template.active) return false
    return template.dayOfMonth <= lastDay
  })
}

export function recurringOccurrences(
  templates: RecurringTemplate[],
  monthKeyValue: string,
): RecurringOccurrence[] {
  const [year, month] = monthKeyValue.split('-').map(Number)

  return recurringForMonth(templates, monthKeyValue).map((template) => {
    const day = clampDay(year, month, template.dayOfMonth)
    return {
      template,
      date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    }
  })
}

export function transactionFromRecurring(
  occurrence: RecurringOccurrence,
  id: string,
): Transaction {
  return {
    id,
    type: occurrence.template.type,
    amount: occurrence.template.amount,
    categoryId: occurrence.template.categoryId,
    date: occurrence.date,
    note: occurrence.template.name,
    recurringTemplateId: occurrence.template.id,
  }
}

export function recurringTotal(
  templates: RecurringTemplate[],
  type: TransactionType,
): number {
  return templates
    .filter((template) => template.active && template.type === type)
    .reduce((total, template) => total + template.amount, 0)
}