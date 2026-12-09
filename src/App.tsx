import { useEffect } from 'react'
import { BottomNav } from './components/BottomNav'
import { useRoute } from './lib/router'
import { StoreProvider } from './store'
import { HomeScreen } from './screens/HomeScreen'
import { RoutineScreen } from './screens/RoutineScreen'
import { HistoryScreen } from './screens/HistoryScreen'
import { ProgressScreen } from './screens/ProgressScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { SessionScreen } from './screens/SessionScreen'

function AppShell() {
  const route = useRoute()
  const routeKey = route.name === 'session' ? route.id : route.name

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [routeKey])

  const showNav = ['home', 'routine', 'history', 'progress'].includes(route.name)
  const activeTab =
    route.name === 'home'
      ? 'inicio'
      : route.name === 'routine'
        ? 'rutina'
        : route.name === 'history'
          ? 'historial'
          : 'progreso'

  return (
    <div className={`app ${route.name === 'session' ? 'app-session' : ''}`}>
      {route.name === 'home' && <HomeScreen />}
      {route.name === 'routine' && <RoutineScreen />}
      {route.name === 'history' && <HistoryScreen />}
      {route.name === 'progress' && <ProgressScreen />}
      {route.name === 'settings' && <SettingsScreen />}
      {route.name === 'session' && <SessionScreen id={route.id} />}
      {showNav && <BottomNav active={activeTab} />}
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  )
}
