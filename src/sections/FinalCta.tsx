import { Link } from 'react-router-dom'
import { Container } from '../components/ui'
import { assetUrl } from '../utils/assetUrl'
import { site } from '../data/site'

export function FinalCta() {
  return (
    <section className="overflow-hidden bg-[var(--color-navy)] text-white">
      <Container className="grid items-center gap-8 pt-16 sm:pt-20 lg:grid-cols-[1.3fr_1fr] lg:py-10">
        <div>
          <h2 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-5xl">Tell us what you want to build.</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
            Share your idea and we&rsquo;ll get back to you. You can also write to{' '}
            <a href={`mailto:${site.email}`} className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">{site.email}</a>.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/plan/" className="inline-flex h-13 items-center rounded-full bg-white px-7 font-semibold text-navy transition-colors hover:bg-tint">Plan your project</Link>
            <Link to="/contact/" className="inline-flex h-13 items-center rounded-full px-7 font-semibold text-white ring-1 ring-white/45 transition-colors hover:bg-white/10">Write to us</Link>
          </div>
        </div>
        <img src={assetUrl('images/3d/logo.webp')} alt="" width={800} height={720} loading="lazy" className="mx-auto w-full max-w-[420px]" />
      </Container>
    </section>
  )
}
