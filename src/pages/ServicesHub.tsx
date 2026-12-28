import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { services, softwareServices, marketingServices, type Service } from '../data/services'
import { FinalCta } from '../sections/FinalCta'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'

/** Starts from the visitor's problem, not from our list of services. */
function ProblemFinder() {
  const [slug, setSlug] = useState(services[0].slug)
  const service = services.find((s) => s.slug === slug)!
  return (
    <section className="bg-tint py-20 sm:py-28">
      <Container>
        <h2 className="display max-w-3xl text-4xl text-ink sm:text-5xl">What is slowing you down?</h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">Pick the line that sounds most like your week. We will show you what fixes it.</p>
        <div className="mt-10 grid gap-x-10 gap-y-8 lg:grid-cols-[1.15fr_1fr]">
          <div role="group" aria-label="Problems" className="order-2 lg:order-1">
            {services.map((s) => (
              <button
                key={s.slug}
                type="button"
                aria-pressed={s.slug === slug}
                onClick={() => setSlug(s.slug)}
                className={cn('block min-h-14 w-full border-b border-[#c9d4f2] py-4 pl-4 pr-3 text-left text-[17px] leading-snug transition-colors first:border-t', s.slug === slug ? 'bg-white font-bold text-ink' : 'text-muted hover:bg-white/60 hover:text-ink')}
              >
                {s.problems[0]}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="order-1 rounded-[32px] bg-white p-6 sm:p-9 lg:sticky lg:top-24 lg:order-2 lg:self-start">
            <img key={service.object} src={assetUrl(`images/3d/${service.object}.webp`)} alt="" width={800} height={720} className="page-enter mx-auto h-auto w-full max-w-[230px] lg:max-w-[360px]" />
            <h3 className="mt-4 text-2xl font-extrabold text-ink">{service.title}</h3>
            <p className="mt-2 text-[17px] leading-relaxed text-muted">{service.solutions[0]}</p>
            <Button to={`/${service.slug}/`} className="mt-6 h-12">See how it works</Button>
          </div>
        </div>
      </Container>
    </section>
  )
}

function ServiceRows({ title, list }: { title: string; list: Service[] }) {
  return (
    <section className="py-14 first:pt-0">
      <h2 className="display text-3xl text-ink sm:text-4xl">{title}</h2>
      <ul className="mt-7 grid gap-x-10 sm:grid-cols-2">
        {list.map((s) => (
          <li key={s.slug} className="border-t border-line">
            <Link to={`/${s.slug}/`} className="group flex items-center gap-5 py-5">
              <img src={assetUrl(`images/3d/${s.object}.webp`)} alt="" width={800} height={720} loading="lazy" className="w-24 flex-shrink-0 transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-105 sm:w-32" />
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-bold text-ink group-hover:text-blue">{s.title}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-muted">{s.shortDescription}</span>
              </span>
              <ArrowRight className="hidden h-5 w-5 flex-shrink-0 text-blue transition-transform group-hover:translate-x-1 sm:block" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function ServicesHub() {
  return (
    <>
      <Seo
        title="Services"
        description="Websites, custom software, apps, CRM, automation and digital marketing for businesses in Jaipur, across India and internationally."
        path="/services/"
        jsonLd={[organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services/' }])]}
      />
      <Container className="pb-14 pt-14 sm:pb-20 sm:pt-24">
        <h1 className="display max-w-4xl text-[clamp(2.6rem,6.4vw,5.25rem)] text-ink">Software that runs the business, marketing that grows it</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">Hire us for one piece or for both sides together. Not sure what you need? Start with the problem.</p>
      </Container>
      <ProblemFinder />
      <Container className="py-20 sm:py-28">
        <ServiceRows title="Websites and software" list={softwareServices} />
        <p className="-mt-6 max-w-2xl text-[15px] leading-relaxed text-muted">API connections, admin dashboards and database work are part of these projects, not separate services.</p>
        <ServiceRows title="Digital marketing" list={marketingServices} />
      </Container>
      <FinalCta />
    </>
  )
}
