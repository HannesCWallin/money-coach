import type { DateFormat } from './types'

export function todayIso(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

export function monthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function monthKeyFromIso(isoDate: string): string {
  return isoDate.slice(0, 7)
}

export function addMonthsToMonthKey(key: string, delta: number): string {
  const [year, month] = key.split('-').map(Number)
  const date = new Date(year, month - 1 + delta, 1)
  return monthKey(date)
}

export function monthLabel(key: string, locale = 'sv-SE'): string {
  const [year, month] = key.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1))
}

export function formatDate(
  isoDate: string,
  format: DateFormat = 'iso',
): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  if (format === 'dmy') {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date)
  }

  if (format === 'mdy') {
    return new Intl.DateTimeFormat('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date)
  }

  return isoDate
}

export function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00`)
  const to = new Date(`${toIso}T00:00:00`)
  return Math.ceil((to.getTime() - from.getTime()) / 86_400_000)
}

export function monthsBetween(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00`)
  const to = new Date(`${toIso}T00:00:00`)
  return Math.max(
    0,
    (to.getFullYear() - from.getFullYear()) * 12 +
      (to.getMonth() - from.getMonth()),
  )
}

export function budgetMonthRange(
  reference: Date,
  startDay: number,
): { start: string; end: string; key: string } {
  const day = Math.min(Math.max(1, startDay), 28)
  const start = new Date(reference.getFullYear(), reference.getMonth(), day)
  if (reference.getDate() < day) {
    start.setMonth(start.getMonth() - 1)
  }
  const end = new Date(start.getFullYear(), start.getMonth() + 1, day)
  end.setDate(end.getDate() - 1)

  return {
    start: toIsoDate(start),
    end: toIsoDate(end),
    key: monthKey(start),
  }
}

export function toIsoDate(date: Date): string {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function clampDay(year: number, month: number, day: number): number {
  return Math.min(Math.max(1, day), daysInMonth(year, month))
}