import { Outlet } from 'react-router-dom'
import { Navigation } from '../app/router'

export function AppLayout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span>Money Coach</span>
        </div>
        <Navigation />
      </header>
      <main id="main-content" className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        Money Coach is a personal organization tool, not financial advice. It does
        not recommend specific investments or financial products.
      </footer>
    </div>
  )
}