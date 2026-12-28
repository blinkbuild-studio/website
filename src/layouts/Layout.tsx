import type { ReactNode } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { FloatingContact } from './FloatingContact'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <a href="#main" className="sr-only z-[60] rounded-full bg-navy px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 pt-18 outline-none">{children}</main>
      <Footer />
      <FloatingContact />
    </div>
  )
}
