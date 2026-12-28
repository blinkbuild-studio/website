import { Container, SectionHeading } from '../components/ui'
import { processSteps } from '../data/content'

export function Process() {
  return (
    <section className="bg-[var(--color-bg-dark)] py-20 sm:py-28">
      <Container className="grid gap-x-16 lg:grid-cols-[1fr_1.7fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading dark title="From idea to launch" description="Six steps, from the first conversation to support after launch." />
        </div>
        <ol>
          {processSteps.map((step, i) => (
            <li key={step.number} className="grid grid-cols-[3.25rem_1fr] border-b border-[var(--color-border-dark)] py-6 first:pt-0 last:border-0">
              <span className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[var(--color-cyan-dark)]" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="text-xl font-bold text-[var(--color-ink-dark)]">{step.title}</h3>
                <p className="mt-1.5 leading-relaxed text-[var(--color-muted-dark)]">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
