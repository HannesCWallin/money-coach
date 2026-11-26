import { daysInMonth } from './date'

export interface ValidationResult {
  valid: boolean
  error?: string
}

export function validateRequired(value: string, label: string): ValidationResult {
  return value.trim()
    ? { valid: true }
    : { valid: false, error: `${label} is required.` }
}

export function validateAmount(value: number, label = 'Amount'): ValidationResult {
  if (!Number.isFinite(value)) {
    return { valid: false, error: `${label} must be a valid number.` }
  }
  if (value <= 0) {
    return { valid: false, error: `${label} must be greater than zero.` }
  }
  if (value > 1_000_000_000) {
    return { valid: false, error: `${label} is too large.` }
  }
  return { valid: true }
}

export function validateGoalTargetDate(
  targetDate: string,
  today = new Date(),
): ValidationResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
    return { valid: false, error: 'Choose a valid target date.' }
  }

  const [year, month, day] = targetDate.split('-').map(Number)
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return { valid: false, error: 'Choose a valid target date.' }
  }

  const todayIso = today.toISOString().slice(0, 10)
  if (targetDate < todayIso) {
    return { valid: false, error: 'Target date cannot be in the past.' }
  }

  return { valid: true }
}

export function validateDayOfMonth(day: number): ValidationResult {
  if (!Number.isInteger(day) || day < 1 || day > 28) {
    return { valid: false, error: 'Day of month must be between 1 and 28.' }
  }
  return { valid: true }
}

export function validateSettingsStartDay(day: number): ValidationResult {
  return validateDayOfMonth(day)
}