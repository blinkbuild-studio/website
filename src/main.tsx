import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, matchPath } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'
import { routes, preload } from './pages/routes'

const base = import.meta.env.BASE_URL
const path = '/' + window.location.pathname.slice(base.length)
const first = routes.find((r) => matchPath(r.path, path))

// The page written into the HTML file stays on screen until the code for this page is here,
// so a first visit never flashes an empty screen.
const start = () => {
  // The file's own title tags and structured data make way for the ones the app keeps up to date.
  document.querySelectorAll('[data-pre]').forEach((el) => el.remove())
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <HelmetProvider>
        <BrowserRouter basename={base}>
          <App />
        </BrowserRouter>
      </HelmetProvider>
    </StrictMode>,
  )
}
void (first ? preload(first.name) : Promise.resolve()).then(start)
