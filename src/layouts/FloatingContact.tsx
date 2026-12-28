import { Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

export function FloatingContact() {
  return (
    <Link
      to="/contact/"
      aria-label="Contact blinkbuild.studio"
      title="Contact us"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg shadow-black/30 transition-transform duration-200 hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <Mail className="h-6 w-6" aria-hidden="true" />
    </Link>
  )
}
