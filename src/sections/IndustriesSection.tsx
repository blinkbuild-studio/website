import { Container, SectionHeading } from '../components/ui'
import { industries } from '../data/content'

export function IndustriesSection() {
  return (
    <section className="bg-[var(--color-bg-dark)] pb-20 sm:pb-28">
      <Container>
        <SectionHeading dark title="Who we build for" />
        <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((ind) => (
            <div key={ind.title}>
              <dt className="text-lg font-bold text-[var(--color-ink-dark)]">{ind.title}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-[var(--color-muted-dark)]">{ind.description}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
