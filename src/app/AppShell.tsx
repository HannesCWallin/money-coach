import { useEffect, useMemo, useState } from 'react'
import { useData } from './DataContext'
import { useTheme } from '../hooks/useTheme'
import { AppRouter } from './router'

export function AppShell() {
  const { data } = useData()
  const [ready, setReady] = useState(false)

  useTheme(data.settings.theme)

  useEffect(() => {
    setReady(true)
  }, [])

  const content = useMemo(() => {
    if (!ready) return null
    return <AppRouter />
  }, [ready])

  return content
}