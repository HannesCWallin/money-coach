import { monthsBetween } from './date'
import type { SavingsGoal } from './types'

export interface GoalProjection {
  monthsRemaining: number
  monthlyNeeded: number
  projectedDate: string | null
  targetReached: boolean
  aheadByMonths: number
}

export function addMonthsToIso(isoDate: string, months: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1 + months, 1)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDay))
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function goalProjection(
  goal: SavingsGoal,
  fromIso: string,
  monthlyAmount: number,
): GoalProjection {
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount)
  const monthsRemaining = Math.max(1, monthsBetween(fromIso, goal.targetDate))
  const monthlyNeeded = remaining === 0 ? 0 : Math.ceil(remaining / monthsRemaining)
  const targetReached = remaining === 0

  if (targetReached) {
    return {
      monthsRemaining: 0,
      monthlyNeeded: 0,
      projectedDate: fromIso,
      targetReached: true,
      aheadByMonths: monthsRemaining,
    }
  }

  if (monthlyAmount <= 0) {
    return {
      monthsRemaining,
      monthlyNeeded,
      projectedDate: null,
      targetReached: false,
      aheadByMonths: -monthsRemaining,
    }
  }

  const monthsToGoal = Math.ceil(remaining / monthlyAmount)
  const projectedDate = addMonthsToIso(fromIso, monthsToGoal)
  const aheadByMonths = monthsRemaining - monthsToGoal

  return {
    monthsRemaining,
    monthlyNeeded,
    projectedDate,
    targetReached: false,
    aheadByMonths,
  }
}

export function goalStatus(
  goal: SavingsGoal,
  monthlyPlan: number,
  fromIso: string,
): { state: 'ahead' | 'behind' | 'on-track'; difference: number } {
  const elapsedMonths = Math.max(0, monthsBetween(goal.createdAt.slice(0, 10), fromIso))
  const expected = monthlyPlan * elapsedMonths
  const difference = goal.savedAmount - expected

  if (elapsedMonths === 0) return { state: 'on-track', difference }
  if (difference > 0) return { state: 'ahead', difference }
  if (difference < 0) return { state: 'behind', difference }
  return { state: 'on-track', difference }
}

export function whatIfGoal(
  goal: SavingsGoal,
  fromIso: string,
  monthlyAmount: number,
): GoalProjection {
  return goalProjection(goal, fromIso, monthlyAmount)
}