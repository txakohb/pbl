import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AppHeader from './components/AppHeader'
import CreatorPage from './pages/CreatorPage'
import LinkDetailPage from './pages/LinkDetailPage'
import LinksPage from './pages/LinksPage'

function AppShell() {
  const location = useLocation()
  const hideHeader = location.pathname.startsWith('/crear')

  return (
    <>
      {!hideHeader && <AppHeader />}
      <Routes>
        <Route path="/" element={<LinksPage />} />
        <Route path="/links/:linkId" element={<LinkDetailPage />} />
        <Route path="/crear" element={<CreatorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}
