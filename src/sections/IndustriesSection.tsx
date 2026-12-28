import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '../components/ui'
import { industries } from '../data/content'

/** The planner starts here: a visitor picks their business and lands on step two. */
export function IndustriesSection() {
  return (
    <section className="bg-navy py-20 text-white sm:py-28">
      <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.45fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="display text-4xl sm:text-[3.4rem]">What do you run?</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/75">Pick your business. The planner suggests what to build first and turns your choices into a written brief.</p>
          <Link to="/plan/" className="mt-7 inline-block py-2 font-semibold underline decoration-sky decoration-2 underline-offset-4 hover:text-lilac">Start with an empty plan</Link>
        </div>
        <ul>
          {industries.map((ind) => (
            <li key={ind.title} className="border-t border-white/20 last:border-b">
              <Link to={`/plan/?for=${ind.plan}`} className="group flex items-center gap-6 py-5">
                <span className="min-w-0 flex-1">
                  <span className="block text-xl font-bold transition-colors group-hover:text-[#8fb0f7] sm:text-2xl">{ind.title}</span>
                  <span className="mt-1 block max-w-[60ch] text-[15px] leading-relaxed text-white/70">{ind.description}</span>
                </span>
                <ArrowRight className="h-6 w-6 flex-shrink-0 text-sky transition-transform group-hover:translate-x-1.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
