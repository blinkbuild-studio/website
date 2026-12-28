import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { DeviceFrame } from '../components/DeviceFrame'
import { Brand3D } from '../three/Brand3D'
import { getServiceBySlug, services, type Service } from '../data/services'
import { demosForService, partsForService } from '../data/related'
import { FaqSection } from '../sections/FaqSection'
import { FinalCta } from '../sections/FinalCta'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'
import NotFound from './NotFound'

function WorkingDemo({ service }: { service: Service }) {
  const demos = demosForService(service.slug)
  const [index, setIndex] = useState(0)
  const demo = demos[index]
  if (!demo) return null
  return (
    <section className="bg-tint py-20 sm:py-28">
      <Container className="grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="display text-4xl text-ink sm:text-5xl">See it working</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">This is a real, running demo we built. Use it here, on a computer or a phone screen.</p>
          {demos.length > 1 && (
            <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Choose a demo">
              {demos.map((d, i) => (
                <button key={d.slug} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className={cn('min-h-11 rounded-full px-5 text-[15px] font-semibold', i === index ? 'bg-navy text-white' : 'bg-white text-ink hover:text-blue')}>
                  {d.name.replace('blinkbuild ', '')}
                </button>
              ))}
            </div>
          )}
          <p className="mt-7 leading-relaxed text-muted">{demo.shortDescription}</p>
          <Link to={`/portfolio/${demo.slug}/`} className="mt-4 inline-block py-2 font-semibold text-blue underline decoration-2 underline-offset-4 hover:text-violet">How this demo was planned</Link>
        </div>
        <DeviceFrame project={demo} className="min-w-0" />
      </Container>
    </section>
  )
}

export default function ServiceDetail() {
  const { slug } = useParams()
  const service = slug ? getServiceBySlug(slug) : undefined
  if (!service) return <NotFound />

  const related = services.filter((s) => service.related.includes(s.slug))
  const need = partsForService(service.slug)
  const planLink = need.length ? `/plan/?need=${need[0]}` : '/plan/'

  return (
    <>
      <Seo
        title={service.title}
        description={service.metaDescription}
        path={`/${service.slug}/`}
        jsonLd={[
          organizationJsonLd(),
          serviceJsonLd(service),
          faqJsonLd(service.faqs),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services/' },
            { name: service.title, path: `/${service.slug}/` },
          ]),
        ]}
      />

      <Container className="grid items-center gap-x-10 pt-8 lg:min-h-[min(700px,calc(100svh-72px))] lg:grid-cols-[1.1fr_1fr] lg:pt-0">
        <div className="lg:py-12">
          <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Services', path: '/services/' }, { name: service.title, path: `/${service.slug}/` }]} />
          <h1>
            <span className="block text-lg font-bold tracking-normal text-violet">{service.title}</span>
            <span className="display mt-3 block text-[clamp(2.4rem,5.2vw,4.25rem)] text-ink">{service.heroHeadline}</span>
          </h1>
          <p className="mt-6 max-w-[36rem] text-lg leading-relaxed text-muted">{service.intro[0]}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to={planLink} className="h-13 !px-7 !text-base">Plan your project</Button>
            <Button to="/contact/" variant="secondary" className="h-13 !px-7 !text-base">Ask a question</Button>
          </div>
        </div>
        <Brand3D kind={service.object} className="-mx-5 h-[82vw] max-h-[440px] sm:mx-0 lg:h-[min(600px,72svh)] lg:max-h-none" />
      </Container>

      <section className="bg-navy py-20 text-white sm:py-28">
        <Container className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <div>
            <h2 className="display text-3xl sm:text-4xl">If this sounds familiar</h2>
            <ul className="mt-8 space-y-6">
              {service.problems.map((p) => (
                <li key={p} className="border-l-2 border-sky pl-5 text-lg leading-relaxed text-white/85">{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="display text-3xl sm:text-4xl">Here is what we do</h2>
            <ul className="mt-8 space-y-6">
              {service.solutions.map((s) => (
                <li key={s} className="flex gap-4 text-lg leading-relaxed text-white/85">
                  <span aria-hidden="true" className="mt-2 h-3.5 w-3.5 flex-shrink-0 rounded-[3px] bg-sky" />{s}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <WorkingDemo service={service} />

      <section className="py-20 sm:py-28">
        <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="display text-4xl text-ink sm:text-5xl">How it goes</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">{service.intro[1]}</p>
          </div>
          <ol className="relative">
            {service.approach.map((step, i) => {
              const at = step.indexOf(':')
              const name = at > 0 ? step.slice(0, at) : ''
              const text = at > 0 ? step.slice(at + 1).trim() : step
              const last = i === service.approach.length - 1
              return (
                <li key={step} className="relative flex gap-6 pb-9 last:pb-0">
                  {!last && <span aria-hidden="true" className="absolute left-[21px] top-11 h-[calc(100%-44px)] w-0.5 bg-line" />}
                  <span aria-hidden="true" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-tint font-heading text-lg font-extrabold text-blue">{i + 1}</span>
                  <div className="pt-1.5">
                    {name && <h3 className="text-xl font-bold text-ink">{name}</h3>}
                    <p className="mt-1 text-[17px] leading-relaxed text-muted">{text.charAt(0).toUpperCase() + text.slice(1)}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Container>
      </section>

      <section className="bg-tint-violet py-20 sm:py-24">
        <Container>
          <h2 className="display text-3xl text-ink sm:text-4xl">What you end up with</h2>
          <ul className="mt-9 grid gap-x-12 gap-y-8 sm:grid-cols-3">
            {service.benefits.map((b) => (
              <li key={b} className="text-xl font-semibold leading-snug text-ink">{b}</li>
            ))}
          </ul>
        </Container>
      </section>

      <FaqSection faqs={service.faqs} title={`Questions about ${service.title === 'UI/UX Design' ? 'design' : service.title.toLowerCase().replace(/^(crm|saas)/, (m) => (m === 'crm' ? 'CRM' : 'SaaS')).replace('erp', 'ERP').replace('instagram', 'Instagram').replace('facebook', 'Facebook')}`} />

      {related.length > 0 && (
        <section className="pb-20 sm:pb-28">
          <Container>
            <h2 className="display text-3xl text-ink sm:text-4xl">Often built together</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-3">
              {related.map((s) => (
                <li key={s.slug}>
                  <Link to={`/${s.slug}/`} className="group flex h-full flex-row items-center gap-4 rounded-[28px] bg-light p-5 transition-colors hover:bg-tint sm:flex-col sm:items-start">
                    <img src={assetUrl(`images/3d/${s.object}.webp`)} alt="" width={800} height={720} loading="lazy" className="w-24 flex-shrink-0 transition-transform duration-500 group-hover:-translate-y-1 sm:w-full sm:max-w-[220px]" />
                    <span>
                      <span className="flex items-center gap-2 text-lg font-bold text-ink">{s.title} <ArrowRight className="h-4 w-4 flex-shrink-0 text-blue transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-muted">{s.shortDescription}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <FinalCta />
    </>
  )
}
