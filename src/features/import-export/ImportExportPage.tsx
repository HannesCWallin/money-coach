import { useRef, useState } from 'react'
import { useData } from '../../app/DataContext'
import { Button, Card, PageHeader } from '../../components/ui'
import {
  ensureImportedCategories,
  guessMapping,
  parseCsv,
  previewImport,
  rowsToTransactions,
  type CsvMapping,
  type ParsedCsv,
} from '../../data/csv'
import { formatMoney } from '../../domain/money'
import type { BackupData } from '../../domain/types'

export function ImportExportPage() {
  const {
    data,
    saveTransaction,
    saveCategory,
    exportBackup,
    importBackup,
  } = useData()
  const fileRef = useRef<HTMLInputElement>(null)
  const backupRef = useRef<HTMLInputElement>(null)
  const [parsed, setParsed] = useState<ParsedCsv | null>(null)
  const [mapping, setMapping] = useState<CsvMapping | null>(null)
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const preview =
    parsed && mapping
      ? previewImport(parsed, mapping)
      : []
  const validRows = preview.filter((row) => row.valid)

  const loadCsv = async (file: File) => {
    setError(null)
    setMessage(null)
    try {
      const text = await file.text()
      const next = parseCsv(text)
      if (next.headers.length === 0 || next.rows.length === 0) {
        setError('The CSV file is empty or could not be read.')
        return
      }
      setParsed(next)
      setMapping(guessMapping(next.headers))
      setFileName(file.name)
    } catch {
      setError('Could not read that CSV file.')
    }
  }

  const runImport = async () => {
    if (!parsed || !mapping) return
    setError(null)
    setMessage(null)
    const rows = previewImport(parsed, mapping)
    const valid = rows.filter((row) => row.valid)
    if (valid.length === 0) {
      setError('No valid rows to import. Check the column mapping.')
      return
    }

    setBusy(true)
    const additions = ensureImportedCategories(valid, data.categories)
    for (const category of additions) {
      await saveCategory(category)
    }
    const allCategories = [...data.categories, ...additions]
    const transactions = rowsToTransactions(valid, allCategories)
    for (const transaction of transactions) {
      await saveTransaction(transaction)
    }
    setBusy(false)
    setMessage(
      `Imported ${transactions.length} transaction${transactions.length === 1 ? '' : 's'}${
        additions.length > 0
          ? ` and created ${additions.length} new categor${additions.length === 1 ? 'y' : 'ies'}`
          : ''
      }.`,
    )
    setParsed(null)
    setMapping(null)
    setFileName('')
    if (fileRef.current) fileRef.current.value = ''
  }

  const downloadBackup = async () => {
    setError(null)
    setMessage(null)
    const backup = await exportBackup()
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `money-coach-backup-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setMessage('Backup downloaded.')
  }

  const restoreBackup = async (file: File) => {
    setError(null)
    setMessage(null)
    try {
      const text = await file.text()
      const backup = JSON.parse(text) as BackupData
      if (
        !backup.settings ||
        !Array.isArray(backup.categories) ||
        !Array.isArray(backup.transactions) ||
        !Array.isArray(backup.recurringTemplates) ||
        !Array.isArray(backup.savingsGoals) ||
        !Array.isArray(backup.budgetLimits)
      ) {
        setError('That file does not look like a Money Coach backup.')
        return
      }
      if (!window.confirm('Restore this backup? Current data will be replaced.')) {
        return
      }
      setBusy(true)
      await importBackup(backup)
      setBusy(false)
      setMessage('Backup restored.')
    } catch {
      setError('Could not read that backup file.')
    } finally {
      if (backupRef.current) backupRef.current.value = ''
    }
  }

  return (
    <>
      <PageHeader
        title="Import & export"
        subtitle="Bring in bank transactions or keep a safe copy of everything."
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

      <div className="two-column">
        <Card>
          <div className="card-heading">
            <h2>Import bank CSV</h2>
            <p className="muted">
              Map your bank’s columns, preview the result, then import valid rows.
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void loadCsv(file)
            }}
          />
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            Choose CSV file
          </Button>
          {fileName ? <p className="muted">Loaded {fileName}</p> : null}

          {parsed && mapping ? (
            <div className="import-mapping">
              <h3>Column mapping</h3>
              <div className="form-grid">
                {(
                  [
                    ['date', 'Date'],
                    ['amount', 'Amount'],
                    ['description', 'Description'],
                    ['category', 'Category'],
                    ['type', 'Type'],
                  ] as const
                ).map(([key, label]) => (
                  <label className="field" key={key}>
                    <span className="field-label">{label}</span>
                    <select
                      value={mapping[key]}
                      onChange={(event) =>
                        setMapping({ ...mapping, [key]: event.target.value })
                      }
                    >
                      <option value="">Not mapped</option>
                      {parsed.headers.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>

              <h3>Preview</h3>
              {preview.length === 0 ? (
                <p className="muted">No rows found.</p>
              ) : (
                <div className="table-wrap">
                  <table className="preview-table">
                    <caption className="sr-only">Import preview</caption>
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Description</th>
                        <th scope="col">Category</th>
                        <th scope="col" className="align-right">
                          Amount
                        </th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.slice(0, 8).map((row, index) => (
                        <tr key={`${row.date}-${index}`}>
                          <td>{row.date || '—'}</td>
                          <td>{row.description || '—'}</td>
                          <td>{row.category || '—'}</td>
                          <td className="align-right">
                            {row.valid
                              ? formatMoney(row.amount, data.settings.currency, data.settings.locale)
                              : '—'}
                          </td>
                          <td>
                            {row.valid ? (
                              <span className="positive">Ready</span>
                            ) : (
                              <span className="negative">{row.error}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="muted">
                {validRows.length} of {preview.length} rows look valid.
              </p>
              <div className="button-row">
                <Button onClick={() => void runImport()} disabled={busy || validRows.length === 0}>
                  {busy ? 'Importing…' : `Import ${validRows.length} rows`}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setParsed(null)
                    setMapping(null)
                    setFileName('')
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}
        </Card>

        <Card>
          <div className="card-heading">
            <h2>Backup & restore</h2>
            <p className="muted">
              Export all data as JSON. Restore replaces the current data on this
              device.
            </p>
          </div>
          <div className="button-row">
            <Button onClick={() => void downloadBackup()}>Export JSON backup</Button>
            <input
              ref={backupRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void restoreBackup(file)
              }}
            />
            <Button variant="secondary" onClick={() => backupRef.current?.click()}>
              Restore from backup
            </Button>
          </div>
          <p className="muted">
            Backups contain all transactions, goals, budgets, categories, and
            settings. Keep the file somewhere safe.
          </p>
        </Card>
      </div>
    </>
  )
}