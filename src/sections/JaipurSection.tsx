import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '../components/ui'
import { jaipurServices } from '../data/content'

export function JaipurSection() {
  return (
    <section className="bg-tint-violet py-20 sm:py-28">
      <Container className="grid gap-x-16 gap-y-10 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="display text-4xl text-ink sm:text-[3.4rem]">Based in Jaipur, working anywhere</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">We can meet in person in Jaipur, or work fully online with you across India and abroad.</p>
        </div>
        <ul>
          {jaipurServices.map((item) => (
            <li key={item.title} className="border-t border-[#cfc0ea] last:border-b">
              <Link to={item.href} className="group flex items-center justify-between gap-4 py-5 text-lg font-bold text-ink hover:text-violet">
                {item.title} <ArrowRight className="h-5 w-5 text-violet transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
