import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

/* Tema claro/oscuro (payco#777). El modo se guarda en localStorage y viaja en
   `data-theme` sobre <html>: `main.tsx` elige el algoritmo de antd y el CSS
   propio (`styles.css`) lee sus variables --pbl-* de ese atributo. Hace falta
   porque las variables CSS de antd solo existen dentro del contenedor .ant-app:
   no llegan a <body> ni a los portales (dropdown del panel de columnas). */

export type ThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'pbl-theme'

function readStoredMode(): ThemeMode {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(STORAGE_KEY)
  } catch {
    /* almacenamiento bloqueado: se queda en claro */
  }
  const mode: ThemeMode = stored === 'dark' ? 'dark' : 'light'
  // Antes del primer pintado, para no parpadear en blanco al recargar en oscuro.
  document.documentElement.dataset.theme = mode
  return mode
}

type ThemeContextValue = { mode: ThemeMode; toggleMode: () => void }

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  toggleMode: () => {},
})

export function useThemeMode() {
  return useContext(ThemeContext)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(readStoredMode)

  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = next
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* sin persistencia, el tema sigue funcionando en la sesion */
      }
      return next
    })
  }, [])

  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
