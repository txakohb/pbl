import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntdApp, ConfigProvider, theme } from 'antd'
import esES from 'antd/locale/es_ES'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import App from './App'
import { ThemeProvider, useThemeMode } from './lib/theme'
import './styles.css'

dayjs.locale('es')

/* El algoritmo de antd (claro u oscuro) lo elige el modo del ThemeProvider
   (payco#777): `darkAlgorithm` trae los tokens oficiales del tema oscuro. */
function ThemedApp() {
  const { mode } = useThemeMode()
  return (
    <ConfigProvider
      locale={esES}
      theme={{
        algorithm: mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      <AntdApp>
        <App />
      </AntdApp>
    </ConfigProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  </StrictMode>,
)
