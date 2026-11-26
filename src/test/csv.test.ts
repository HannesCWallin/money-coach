import { describe, expect, it } from 'vitest'
import {
  guessMapping,
  parseCsv,
  previewImport,
  rowsToTransactions,
} from '../data/csv'

describe('parseCsv', () => {
  it('parses headers and rows', () => {
    const text = 'Date,Amount,Description\n2025-01-01,100,Food'
    const parsed = parseCsv(text)
    expect(parsed.headers).toEqual(['Date', 'Amount', 'Description'])
    expect(parsed.rows).toHaveLength(1)
  })
})

describe('guessMapping', () => {
  it('guesses columns', () => {
    const m = guessMapping(['Date', 'Amount', 'Description', 'Category'])
    expect(m.date).toBe('Date')
    expect(m.amount).toBe('Amount')
    expect(m.description).toBe('Description')
    expect(m.category).toBe('Category')
  })
})

describe('previewImport', () => {
  it('validates rows', () => {
    const parsed = parseCsv('Date,Amount,Desc\n2025-01-01,100,Food\nbad,abc,X')
    const mapping = { date: 'Date', amount: 'Amount', description: 'Desc', category: '', type: '' }
    const preview = previewImport(parsed, mapping)
    expect(preview[0].valid).toBe(true)
    expect(preview[1].valid).toBe(false)
  })
})

describe('rowsToTransactions', () => {
  it('maps rows to transactions', () => {
    const parsed = parseCsv('Date,Amount,Desc\n2025-01-01,100,Food')
    const mapping = { date: 'Date', amount: 'Amount', description: 'Desc', category: '', type: '' }
    const preview = previewImport(parsed, mapping)
    const txs = rowsToTransactions(preview, [])
    expect(txs).toHaveLength(1)
    expect(txs[0].amount).toBe(10000)
  })
})
