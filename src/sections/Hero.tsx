import { Brand3D } from '../three/Brand3D'
import { Button, Container } from '../components/ui'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[var(--color-bg-dark)]">
      <Container className="grid items-center gap-x-6 lg:min-h-[min(820px,calc(100svh-72px))] lg:grid-cols-[1.02fr_1fr]">
        <div className="relative z-10 pt-12 lg:py-16">
          <h1 className="text-[clamp(2.6rem,6.1vw,5.1rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--color-ink-dark)]">
            We build websites people want to explore.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-[var(--color-muted-dark)] sm:text-xl">
            3D websites, apps, CRM and business software for growing companies, plus the marketing that brings customers to them.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button to="/plan/" className="h-13 !px-7 !text-base">
              Plan your project
            </Button>
            <Button href="#work" variant="secondary" className="h-13 !px-7 !text-base">
              Try the live demos
            </Button>
          </div>
        </div>
        <Brand3D kind="logo" className="-mx-5 h-[88vw] max-h-[460px] sm:mx-0 lg:-mr-16 lg:h-[min(720px,82svh)] lg:max-h-none" />
      </Container>
    </section>
  )
}
