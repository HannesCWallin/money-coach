import { budgetSummary } from './budget'
import { addMonthsToMonthKey, budgetMonthRange, monthKey, toIsoDate } from './date'
import { formatMoney } from './money'
import { goalProjection, goalStatus } from './savings'
import type { AppData } from './types'

export type InsightTone = 'positive' | 'warning' | 'neutral'

export interface Insight {
  id: string
  tone: InsightTone
  title: string
  message: string
  priority: number
}

function previousRange(reference: Date, startDay: number) {
  const current = budgetMonthRange(reference, startDay)
  const currentStart = new Date(`${current.start}T00:00:00`)
  const previousStart = new Date(
    currentStart.getFullYear(),
    currentStart.getMonth() - 1,
    currentStart.getDate(),
  )
  return {
    start: toIsoDate(previousStart),
    end: toIsoDate(new Date(currentStart.getTime() - 86_400_000)),
  }
}

export function generateInsights(
  data: AppData,
  reference = new Date(),
): Insight[] {
  const startDay = data.settings.budgetMonthStartDay
  const currentRange = budgetMonthRange(reference, startDay)
  const previous = previousRange(reference, startDay)
  const current = budgetSummary(
    data.transactions,
    data.budgetLimits,
    currentRange.start,
    currentRange.end,
  )
  const previousSummary = budgetSummary(
    data.transactions,
    [],
    previous.start,
    previous.end,
  )
  const categoryNames = new Map(
    data.categories.map((category) => [category.id, category.name]),
  )
  const insights: Insight[] = []
  const money = (amount: number) => formatMoney(amount, data.settings.currency, data.settings.locale)

  if (data.transactions.length === 0) {
    insights.push({
      id: 'no-transactions',
      tone: 'neutral',
      title: 'Your month is a blank page',
      message:
        'Add your first income or expense and the coach can start spotting patterns.',
      priority: 100,
    })
  }

  for (const status of current.categoryStatus) {
    const name = categoryNames.get(status.categoryId) ?? 'Category'
    if (status.state === 'over') {
      insights.push({
        id: `over-${status.categoryId}`,
        tone: 'warning',
        title: `${name} is over budget`,
        message: `You have spent ${money(status.spent)} of your ${money(
          status.limit,
        )} limit. That is ${money(Math.abs(status.remaining))} over.`,
        priority: 10,
      })
    } else if (status.state === 'warning') {
      insights.push({
        id: `warning-${status.categoryId}`,
        tone: 'warning',
        title: `${name} is close to its limit`,
        message: `Only ${money(status.remaining)} is left in this category for the current budget month.`,
        priority: 20,
      })
    }
  }

  for (const [categoryId, spent] of Object.entries(current.categorySpend)) {
    const previousSpent = previousSummary.categorySpend[categoryId] ?? 0
    if (previousSpent <= 0 || spent <= previousSpent) continue
    const increase = (spent - previousSpent) / previousSpent
    if (increase < 0.1 || spent - previousSpent < 10_000) continue
    const name = categoryNames.get(categoryId) ?? 'Category'
    insights.push({
      id: `increase-${categoryId}`,
      tone: 'neutral',
      title: `${name} is up this month`,
      message: `You spent ${Math.round(increase * 100)}% more on ${name.toLowerCase()} than last month.`,
      priority: 40,
    })
  }

  for (const goal of data.savingsGoals) {
    const projection = goalProjection(goal, currentRange.start, 0)
    const status = goalStatus(goal, projection.monthlyNeeded, currentRange.start)
    const name = goal.name

    if (projection.targetReached) {
      insights.push({
        id: `goal-done-${goal.id}`,
        tone: 'positive',
        title: `${name} is fully funded`,
        message: 'You reached the target amount. You can set a new goal whenever you are ready.',
        priority: 15,
      })
      continue
    }

    if (status.state === 'behind') {
      insights.push({
        id: `goal-behind-${goal.id}`,
        tone: 'warning',
        title: `${name} is behind plan`,
        message: `You are ${money(Math.abs(status.difference))} behind the pace needed to reach the target by ${goal.targetDate}.`,
        priority: 25,
      })
    } else if (status.state === 'ahead') {
      insights.push({
        id: `goal-ahead-${goal.id}`,
        tone: 'positive',
        title: `${name} is ahead of plan`,
        message: `You are ${money(status.difference)} ahead of the pace needed for your target date.`,
        priority: 30,
      })
    }

    if (projection.monthlyNeeded > 0) {
      const extra = 40_000
      const withExtra = goalProjection(goal, currentRange.start, projection.monthlyNeeded + extra)
      const earlier = Math.max(
        0,
        (projection.projectedDate && withExtra.projectedDate
          ? monthsUntil(projection.projectedDate, withExtra.projectedDate)
          : 0),
      )
      if (earlier > 0) {
        insights.push({
          id: `goal-whatif-${goal.id}`,
          tone: 'neutral',
          title: `A small boost for ${name}`,
          message: `Saving ${money(extra)} more per month gets you to ${name} ${earlier} month${earlier === 1 ? '' : 's'} earlier.`,
          priority: 50,
        })
      }
    }
  }

  if (current.remaining > 0 && data.savingsGoals.length === 0) {
    insights.push({
      id: 'no-goals',
      tone: 'neutral',
      title: 'Give your money a job',
      message: `You have ${money(current.remaining)} left this month. A small savings goal can turn that into progress.`,
      priority: 35,
    })
  }

  if (insights.length === 0) {
    insights.push({
      id: 'steady',
      tone: 'positive',
      title: 'You are in a steady place',
      message:
        'No budget warnings or unusual category changes right now. Keep going and check back after your next update.',
      priority: 90,
    })
  }

  return insights.sort((a, b) => a.priority - b.priority)
}

function monthsUntil(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00`)
  const to = new Date(`${toIso}T00:00:00`)
  return Math.max(
    0,
    (to.getFullYear() - from.getFullYear()) * 12 +
      (to.getMonth() - from.getMonth()),
  )
}

export function nextMonthKey(reference = new Date()): string {
  return addMonthsToMonthKey(monthKey(reference), 1)
}