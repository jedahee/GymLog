import { Dumbbell, History, Home, TrendingUp } from 'lucide-react'
import { navigate } from '../lib/router'

const ITEMS = [
  { path: 'inicio', label: 'Inicio', icon: Home },
  { path: 'rutina', label: 'Rutina', icon: Dumbbell },
  { path: 'historial', label: 'Historial', icon: History },
  { path: 'progreso', label: 'Progreso', icon: TrendingUp },
] as const

export function BottomNav({ active }: { active: string }) {
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      {ITEMS.map((item) => {
        const Icon = item.icon
        const isActive = active === item.path
        return (
          <button
            key={item.path}
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={21} strokeWidth={isActive ? 2.4 : 1.9} />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
