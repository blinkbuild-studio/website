import type { ReactNode } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { FloatingContact } from './FloatingContact'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Header />
      <main className="flex-1 pt-18">{children}</main>
      <Footer />
      <FloatingContact />
    </div>
  )
}
