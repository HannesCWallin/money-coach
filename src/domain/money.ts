const MINOR_UNITS: Record<string, number> = {
  SEK: 100,
  EUR: 100,
  USD: 100,
  GBP: 100,
  NOK: 100,
  DKK: 100,
}

export function minorUnitsFor(currency: string): number {
  return MINOR_UNITS[currency] ?? 100
}

export function parseAmountToMinor(input: string): number | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  let normalized = trimmed.replace(/\s/g, '').replace(/kr|sek|eur|usd/gi, '')

  if (normalized.includes(',') && normalized.includes('.')) {
    normalized =
      normalized.lastIndexOf(',') > normalized.lastIndexOf('.')
        ? normalized.replace(/\./g, '').replace(',', '.')
        : normalized.replace(/,/g, '')
  } else if (normalized.includes(',')) {
    normalized = normalized.replace(',', '.')
  }

  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) return null

  const value = Number(normalized)
  if (!Number.isFinite(value)) return null

  return Math.round(value * 100)
}

export function formatMoney(
  amountMinor: number,
  currency = 'SEK',
  locale = 'sv-SE',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)
}

export function formatSignedMoney(
  amountMinor: number,
  currency = 'SEK',
  locale = 'sv-SE',
): string {
  const formatted = formatMoney(Math.abs(amountMinor), currency, locale)
  return amountMinor < 0 ? `-${formatted}` : formatted
}

export function clampMinor(amountMinor: number): number {
  return Math.max(0, Math.round(amountMinor))
}