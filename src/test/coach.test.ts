import { describe, expect, it } from 'vitest'
import { generateInsights } from '../domain/coach'
import { createEmptyAppData, createSampleAppData } from '../data/sampleData'

describe('generateInsights', () => {
  it('prompts when no transactions', () => {
    const data = createEmptyAppData()
    const insights = generateInsights(data)
    expect(insights.some((i) => i.id === 'no-transactions')).toBe(true)
  })

  it('returns insights for sample data', () => {
    const data = createSampleAppData()
    const insights = generateInsights(data)
    expect(insights.length).toBeGreaterThan(0)
    // sorted by priority
    for (let i = 1; i < insights.length; i++) {
      expect(insights[i].priority).toBeGreaterThanOrEqual(insights[i - 1].priority)
    }
  })

  it('flags over-budget category', () => {
    const data = createSampleAppData()
    // push dining spend way over by adding transaction
    data.transactions.push({
      id: 'x',
      type: 'expense',
      amount: 1000000,
      categoryId: 'cat-dining',
      date: data.transactions[0].date,
      note: 'big dinner',
    })
    const insights = generateInsights(data)
    expect(insights.some((i) => i.id.startsWith('over-'))).toBe(true)
  })
})
