import { Suspense, lazy, useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'
import { nav } from '../data/site'
import { Button, Container } from '../components/ui'
import { Logo } from '../components/Logo'
import { cn } from '../lib/cn'

// Loaded the first time someone searches, then kept.
const SearchDialog = lazy(() => import('../components/SearchDialog').then((m) => ({ default: m.SearchDialog })))

export function Header() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [used, setUsed] = useState(false)
  if (search && !used) setUsed(true)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setMenu(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = menu || search ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menu, search])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setMenu(false)
        setSearch(true)
      } else if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className={cn('fixed top-0 z-50 w-full border-b transition-colors duration-300', scrolled || menu ? 'border-line bg-white/95 backdrop-blur-md' : 'border-transparent bg-white/80 backdrop-blur-sm')}>
      <Container className="flex h-18 items-center justify-between gap-4">
        <NavLink to="/" className="flex min-h-11 items-center gap-2.5 text-lg font-bold tracking-tight text-ink">
          <Logo />
          <span>blinkbuild<span className="text-gradient">.studio</span></span>
        </NavLink>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {nav.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              className={({ isActive }) => cn('py-2 text-[15px] font-medium underline-offset-8 transition-colors hover:text-blue', isActive ? 'text-blue underline decoration-2' : 'text-muted')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <button type="button" onClick={() => setSearch(true)} aria-label="Search the site" aria-keyshortcuts="Control+K /" title="Search (Ctrl K)" className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-tint hover:text-blue">
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
          <Button to="/plan/" className="!hidden h-11 !px-5 !py-0 sm:!inline-flex">
            Plan your project
          </Button>
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-tint lg:hidden" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="site-menu" onClick={() => setMenu((v) => !v)}>
            {menu ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </Container>

      {menu && (
        <nav id="site-menu" aria-label="Menu" className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-white lg:hidden">
          <Container className="flex min-h-full flex-col justify-between gap-8 py-6">
            <div className="flex flex-col">
              {nav.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === '/'}
                  onClick={() => setMenu(false)}
                  className={({ isActive }) => cn('display border-b border-line py-4 text-3xl', isActive ? 'text-blue' : 'text-ink')}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <Button to="/plan/" className="h-14 w-full !text-base" onClick={() => setMenu(false)}>
              Plan your project
            </Button>
          </Container>
        </nav>
      )}
      {used && (
        <Suspense fallback={null}>
          <SearchDialog open={search} onClose={() => setSearch(false)} />
        </Suspense>
      )}
    </header>
  )
}
