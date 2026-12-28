import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '../components/ui'
import { softwareServices, marketingServices, type Service } from '../data/services'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'

function ServiceList({ title, services, active, onActive }: { title: string; services: Service[]; active: string; onActive: (s: Service) => void }) {
  return (
    <div>
      <h3 className="text-lg font-bold text-violet">{title}</h3>
      <ul className="mt-2">
        {services.map((s) => (
          <li key={s.slug} className="border-b border-line">
            <Link to={`/${s.slug}/`} onPointerEnter={() => onActive(s)} onFocus={() => onActive(s)} className="group flex items-center gap-4 py-3.5">
              <img src={assetUrl(`images/3d/${s.object}.webp`)} alt="" width={800} height={720} loading="lazy" className="h-14 w-16 flex-shrink-0 object-contain lg:hidden" />
              <span className={cn('font-heading text-xl font-bold leading-tight tracking-tight transition-colors lg:text-[1.7rem]', active === s.slug ? 'text-ink lg:text-blue' : 'text-ink group-hover:text-blue')}>{s.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A plain list of links. On a computer, the object beside it changes with the line you point at. */
export function ServicesSection() {
  const [active, setActive] = useState<Service>(softwareServices[1])
  return (
    <section id="services" className="py-20 sm:py-28">
      <Container>
        <h2 className="display max-w-4xl text-4xl text-ink sm:text-[3.4rem]">Software to run the business. Marketing to grow it.</h2>
        <div className="mt-12 grid gap-x-16 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-12">
            <ServiceList title="Websites and software" services={softwareServices} active={active.slug} onActive={setActive} />
            <ServiceList title="Digital marketing" services={marketingServices} active={active.slug} onActive={setActive} />
          </div>
          <div className="hidden lg:block" aria-hidden="true">
            <div className="sticky top-28 rounded-[36px] bg-gradient-to-b from-tint to-tint-violet p-8">
              <img key={active.object} src={assetUrl(`images/3d/${active.object}.webp`)} alt="" width={800} height={720} className="page-enter mx-auto w-full max-w-[460px]" />
              <p className="mx-auto mt-2 max-w-sm pb-4 text-center text-lg leading-relaxed text-ink">{active.shortDescription}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
