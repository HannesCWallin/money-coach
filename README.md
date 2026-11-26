# Money Coach

Money Coach is a calm, mobile-first personal finance app that helps you track
income and expenses, set budgets, save toward goals, and get concrete, rule-based
coaching insights. All data stays on the device (IndexedDB). No backend, no
login, no financial advice.

## Tech stack

- React 19 + TypeScript + Vite
- Dexie (IndexedDB) behind a repository interface
- react-router-dom
- PapaParse for CSV import
- Vitest + Testing Library for tests

Business logic lives in `src/domain/*` as pure TypeScript modules, completely
separate from the UI, so it can be reused by a future mobile app.

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## Scripts

- `npm run dev` - start the dev server
- `npm run build` - typecheck and build for production
- `npm run preview` - preview the production build
- `npm run lint` - run oxlint
- `npm run test` - run unit tests once
- `npm run test:watch` - run tests in watch mode

## Data and privacy

All data is stored locally in IndexedDB under the database name `money-coach`.
Nothing leaves the device. Use Settings -> Export JSON backup to keep a copy,
and Import & export to restore.

## Testing

Unit tests cover the calculation logic: money parsing/formatting, dates and
budget months, budget summaries, savings goal projections, recurring
transactions, validation, CSV import, and coach insights.

```bash
npm run test
```

## Notes

Money Coach is a personal organization tool, not financial advice. It does not
recommend specific investments or financial products.

## Suggested next steps toward an App Store version

- Wrap the web app with Capacitor or React Native WebView for iOS/Android.
- Replace the Dexie repository with a cloud-synced implementation behind the
  existing `Repository` interface.
- Add biometric/PIN app lock and encrypted local storage.
- Add push reminders for recurring transactions and goal milestones.
- Add localization files and ship the locale selector already present in
  settings.
- Add end-to-end tests (Playwright) for the main flows.
