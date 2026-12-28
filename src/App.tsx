import { Routes, Route, useLocation } from 'react-router-dom'
import { Suspense, useEffect } from 'react'
import { Layout } from './layouts/Layout'
import { routes } from './pages/routes'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

function RouteFallback() {
  return <div className="min-h-screen bg-[var(--color-bg)]" role="status" aria-label="Loading" />
}

function App() {
  const { pathname } = useLocation()
  return (
    <Layout>
      <ScrollToTop />
      <div key={pathname} className="page-enter">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {routes.map(({ path, Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
          </Routes>
        </Suspense>
      </div>
    </Layout>
  )
}

export default App
