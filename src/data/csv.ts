import Papa from 'papaparse'
import type { Category, Transaction, TransactionType } from '../domain/types'
import { parseAmountToMinor } from '../domain/money'

export interface CsvMapping {
  date: string
  amount: string
  description: string
  category: string
  type: string
}

export interface ImportPreviewRow {
  date: string
  amount: number
  description: string
  category: string
  type: TransactionType
  valid: boolean
  error?: string
}

export interface ParsedCsv {
  headers: string[]
  rows: Record<string, string>[]
}

export function parseCsv(text: string): ParsedCsv {
  const result = Papa.parse<Record<string, string>>(text.trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  })

  return {
    headers: result.meta.fields ?? [],
    rows: result.data,
  }
}

export function guessMapping(headers: string[]): CsvMapping {
  const lower = headers.map((header) => header.toLowerCase())
  const find = (candidates: string[]) =>
    headers[lower.findIndex((header) => candidates.some((candidate) => header.includes(candidate)))] ?? ''

  return {
    date: find(['date', 'datum', 'transaction date']),
    amount: find(['amount', 'belopp', 'sum']),
    description: find(['description', 'text', 'beskrivning', 'name']),
    category: find(['category', 'kategori']),
    type: find(['type', 'typ']),
  }
}

function normalizeDate(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`

  const european = trimmed.match(/^(\d{2})[/.](\d{2})[/.](\d{4})$/)
  if (european) return `${european[3]}-${european[2]}-${european[1]}`

  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toISOString().slice(0, 10)
}

function normalizeType(value: string, amount: number): TransactionType {
  const lower = value.toLowerCase()
  if (lower.includes('income') || lower.includes('intäkt') || lower.includes('inkomst')) {
    return 'income'
  }
  if (lower.includes('expense') || lower.includes('utgift') || lower.includes('kostnad')) {
    return 'expense'
  }
  return amount >= 0 ? 'income' : 'expense'
}

export function previewImport(
  parsed: ParsedCsv,
  mapping: CsvMapping,
): ImportPreviewRow[] {
  return parsed.rows.map((row) => {
    const date = normalizeDate(row[mapping.date] ?? '')
    const amount = parseAmountToMinor(row[mapping.amount] ?? '')
    const description = (row[mapping.description] ?? '').trim()
    const category = (row[mapping.category] ?? '').trim()
    const type = normalizeType(row[mapping.type] ?? '', amount ?? 0)

    if (!date) {
      return {
        date: '',
        amount: amount ?? 0,
        description,
        category,
        type,
        valid: false,
        error: 'Invalid date',
      }
    }
    if (amount === null || amount === 0) {
      return {
        date,
        amount: 0,
        description,
        category,
        type,
        valid: false,
        error: 'Invalid amount',
      }
    }

    return {
      date,
      amount: Math.abs(amount),
      description,
      category,
      type: amount < 0 ? 'expense' : type,
      valid: true,
    }
  })
}

export function ensureImportedCategories(
  rows: ImportPreviewRow[],
  categories: Category[],
): Category[] {
  const existing = new Set(categories.map((category) => category.name.toLowerCase()))
  const additions: Category[] = []

  for (const row of rows) {
    if (!row.valid || !row.category) continue
    const key = row.category.toLowerCase()
    if (existing.has(key)) continue
    existing.add(key)
    additions.push({
      id: `import-${crypto.randomUUID()}`,
      name: row.category,
      type: row.type,
      builtIn: false,
    })
  }

  return additions
}

export function rowsToTransactions(
  rows: ImportPreviewRow[],
  categories: Category[],
): Transaction[] {
  const byName = new Map(
    categories.map((category) => [category.name.toLowerCase(), category]),
  )

  return rows
    .filter((row) => row.valid)
    .map((row) => {
      const category =
        byName.get(row.category.toLowerCase()) ??
        categories.find((item) => item.type === row.type && item.name === 'Other') ??
        categories[0]
      return {
        id: crypto.randomUUID(),
        type: row.type,
        amount: row.amount,
        categoryId: category?.id ?? 'cat-other',
        date: row.date,
        note: row.description || 'Imported transaction',
      }
    })
}