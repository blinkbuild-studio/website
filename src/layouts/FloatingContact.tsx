import { Mail } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

// Hidden where it would repeat the page itself or cover the planner's own buttons.
const HIDDEN = ['/contact', '/plan']

export function FloatingContact() {
  const { pathname } = useLocation()
  if (HIDDEN.some((p) => pathname.startsWith(p))) return null
  return (
    <Link
      to="/contact/"
      aria-label="Contact blinkbuild.studio"
      title="Contact us"
      className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[var(--color-blue)] text-white shadow-lg shadow-navy/25 transition-transform duration-200 hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <Mail className="h-5 w-5" aria-hidden="true" />
    </Link>
  )
}
