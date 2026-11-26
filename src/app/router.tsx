import { Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { useData } from './DataContext'
import { OnboardingPage } from '../features/onboarding/OnboardingPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { TransactionsPage } from '../features/transactions/TransactionsPage'
import { BudgetPage } from '../features/budget/BudgetPage'
import { SavingsGoalsPage } from '../features/goals/SavingsGoalsPage'
import { CoachPage } from '../features/coach/CoachPage'
import { ImportExportPage } from '../features/import-export/ImportExportPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { AppLayout } from '../components/AppLayout'

export function AppRouter() {
  const { data } = useData()

  if (!data.settings.onboardingComplete) {
    return <OnboardingPage />
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/budget" element={<BudgetPage />} />
        <Route path="/goals" element={<SavingsGoalsPage />} />
        <Route path="/coach" element={<CoachPage />} />
        <Route path="/import-export" element={<ImportExportPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/transactions', label: 'Transactions' },
  { to: '/budget', label: 'Budget' },
  { to: '/goals', label: 'Savings goals' },
  { to: '/coach', label: 'Coach' },
  { to: '/import-export', label: 'Import & export' },
  { to: '/settings', label: 'Settings' },
]

export function Navigation() {
  return (
    <nav className="navigation" aria-label="Main navigation">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}