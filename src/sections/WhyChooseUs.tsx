import { Container, SectionHeading } from '../components/ui'
import { whyChooseUs } from '../data/content'

export function WhyChooseUs() {
  return (
    <section className="bg-[var(--color-bg-secondary-dark)] py-20 sm:py-28">
      <Container>
        <SectionHeading dark title="What working with us is like" />
        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {whyChooseUs.map((item) => (
            <div key={item.title} className="border-t-2 border-[var(--color-blue-dark)] pt-5">
              <h3 className="text-lg font-bold text-[var(--color-ink-dark)]">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-muted-dark)]">{item.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
