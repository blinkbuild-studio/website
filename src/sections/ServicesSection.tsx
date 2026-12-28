import { Link } from 'react-router-dom'
import { Container, SectionHeading } from '../components/ui'
import { softwareServices, marketingServices, type Service } from '../data/services'

function ServiceList({ title, services }: { title: string; services: Service[] }) {
  return (
    <div>
      <h3 className="text-2xl font-extrabold tracking-tight text-[var(--color-ink-dark)]">{title}</h3>
      <ul className="mt-6 border-t border-[var(--color-border-dark)]">
        {services.map((s) => (
          <li key={s.slug} className="border-b border-[var(--color-border-dark)]">
            <Link to={`/${s.slug}/`} className="group block py-5">
              <span className="text-lg font-bold text-[var(--color-ink-dark)] transition-colors group-hover:text-[var(--color-blue-dark)]">{s.title}</span>
              <span className="mt-1 block max-w-[56ch] text-[15px] leading-relaxed text-[var(--color-muted-dark)]">{s.shortDescription}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ServicesSection() {
  return (
    <section id="services" className="bg-[var(--color-bg-dark)] py-20 sm:py-28">
      <Container>
        <SectionHeading
          dark
          title="Software to run the business. Marketing to grow it."
          description="Hire us for one piece or for both sides together."
        />
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <ServiceList title="Websites and software" services={softwareServices} />
          <ServiceList title="Digital marketing" services={marketingServices} />
        </div>
      </Container>
    </section>
  )
}
