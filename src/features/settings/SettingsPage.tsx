import { useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Card, Field, PageHeader } from '../../components/ui'
import { validateSettingsStartDay } from '../../domain/validation'
import type { DateFormat, ThemeMode } from '../../domain/types'

export function SettingsPage() {
  const { data, updateSettings, clearAllData, loadSampleData } = useData()
  const [currency, setCurrency] = useState(data.settings.currency)
  const [startDay, setStartDay] = useState(String(data.settings.budgetMonthStartDay))
  const [theme, setTheme] = useState<ThemeMode>(data.settings.theme)
  const [dateFormat, setDateFormat] = useState<DateFormat>(data.settings.dateFormat)
  const [locale, setLocale] = useState(data.settings.locale)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const save = async () => {
    setError(null)
    setMessage(null)
    const dayCheck = validateSettingsStartDay(Number(startDay))
    if (!dayCheck.valid) return setError(dayCheck.error ?? 'Invalid start day.')

    setBusy(true)
    await updateSettings({
      ...data.settings,
      currency,
      budgetMonthStartDay: Number(startDay),
      theme,
      dateFormat,
      locale,
    })
    setBusy(false)
    setMessage('Settings saved.')
  }

  const reset = async () => {
    if (!window.confirm('Delete all data on this device? This cannot be undone.')) {
      return
    }
    setBusy(true)
    await clearAllData()
    setBusy(false)
    setMessage('All data deleted.')
  }

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Make the app feel right for you. Everything stays on this device."
      />

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="form-success" role="status">
          {message}
        </p>
      ) : null}

      <div className="settings-grid">
        <Card>
          <h2>Preferences</h2>
          <div className="form-stack">
            <Field label="Currency">
              <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
                <option value="SEK">SEK — Swedish krona</option>
                <option value="EUR">EUR — Euro</option>
                <option value="USD">USD — US dollar</option>
                <option value="GBP">GBP — British pound</option>
                <option value="NOK">NOK — Norwegian krone</option>
                <option value="DKK">DKK — Danish krone</option>
              </select>
            </Field>
            <Field label="Date format">
              <select
                value={dateFormat}
                onChange={(event) => setDateFormat(event.target.value as DateFormat)}
              >
                <option value="iso">YYYY-MM-DD</option>
                <option value="dmy">DD/MM/YYYY</option>
                <option value="mdy">MM/DD/YYYY</option>
              </select>
            </Field>
            <Field label="Locale">
              <select value={locale} onChange={(event) => setLocale(event.target.value)}>
                <option value="sv-SE">Swedish (sv-SE)</option>
                <option value="en-US">English US (en-US)</option>
                <option value="en-GB">English UK (en-GB)</option>
                <option value="nb-NO">Norwegian (nb-NO)</option>
                <option value="da-DK">Danish (da-DK)</option>
                <option value="de-DE">German (de-DE)</option>
                <option value="fr-FR">French (fr-FR)</option>
              </select>
            </Field>
            <Field label="First day of budget month">
              <input
                type="number"
                min={1}
                max={28}
                value={startDay}
                onChange={(event) => setStartDay(event.target.value)}
              />
            </Field>
            <Field label="Theme">
              <select
                value={theme}
                onChange={(event) => setTheme(event.target.value as ThemeMode)}
              >
                <option value="system">Follow system</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </Field>
            <div className="button-row">
              <Button onClick={() => void save()} disabled={busy}>
                {busy ? 'Saving…' : 'Save settings'}
              </Button>
              <Button variant="secondary" onClick={() => void loadSampleData()}>
                Load sample data
              </Button>
            </div>
          </div>
        </Card>

        <Card className="danger-card">
          <h2>Start over</h2>
          <p className="muted">
            Delete all transactions, goals, budgets, categories, and settings from
            this device. This cannot be undone.
          </p>
          <Button variant="danger" onClick={() => void reset()} disabled={busy}>
            Delete all data
          </Button>
        </Card>

        <Card className="disclaimer-card">
          <h2>Not financial advice</h2>
          <p>
            Money Coach is for personal organization only. It does not recommend
            specific investments or financial products.
          </p>
        </Card>
      </div>
    </>
  )
}