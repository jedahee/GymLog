import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'routine' }
  | { name: 'history' }
  | { name: 'progress' }
  | { name: 'settings' }
  | { name: 'session'; id: string }

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [path, id] = raw.split('/')
  switch (path) {
    case 'rutina':
      return { name: 'routine' }
    case 'historial':
      return { name: 'history' }
    case 'progreso':
      return { name: 'progress' }
    case 'ajustes':
      return { name: 'settings' }
    case 'entrenar':
      return { name: 'session', id: id ?? '' }
    default:
      return { name: 'home' }
  }
}

export function navigate(path: string): void {
  const clean = path.replace(/^#?\/?/, '')
  const next = `#/${clean}`
  if (window.location.hash !== next) {
    window.location.hash = next
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash())

  useEffect(() => {
    const onChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}
