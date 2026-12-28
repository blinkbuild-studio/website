import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Container, SectionHeading } from '../components/ui'
import { projects, type Project } from '../data/projects'
import { demoPicture } from '../data/demoObjects'
import { cn } from '../lib/cn'
import { assetUrl } from '../utils/assetUrl'

const order = [
  'ecommerce-store', 'restaurant-website', 'healthcare-website', 'crm-saas', 'learning-platform',
  'hotel-resort-website', 'salon-booking-platform', 'invoice-billing-saas', 'inventory-order-portal', 'medical-store',
]

const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen']

function DemoTile({ project, wide }: { project: Project; wide?: boolean }) {
  return (
    <a
      href={project.liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('group flex flex-col rounded-[28px] bg-[var(--color-card-dark)] p-5 transition-shadow duration-300 hover:shadow-[0_24px_60px_-24px_rgba(18,75,214,0.45)]', wide && 'lg:col-span-3 lg:grid lg:grid-cols-[1fr_1.4fr] lg:content-center lg:gap-x-10 lg:p-8')}
    >
      <img
        src={assetUrl(demoPicture(project))}
        alt=""
        width={800}
        height={720}
        loading="lazy"
        className="aspect-[8/7] w-full rounded-xl object-contain transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] lg:row-span-2"
      />
      <span className="mt-3 flex items-center justify-between gap-3 px-1">
        <span className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--color-ink-dark)]">{project.industry}</span>
        <ArrowUpRight className="h-5 w-5 flex-shrink-0 text-[var(--color-blue-dark)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
      <span className="mt-1 px-1 pb-1 text-[15px] leading-relaxed text-[var(--color-muted-dark)]">{project.shortDescription}</span>
    </a>
  )
}

export function PortfolioPreview() {
  const lead = projects.find((p) => p.slug === 'real-estate-platform')
  const listed = order.map((slug) => projects.find((p) => p.slug === slug)).filter((p): p is Project => Boolean(p))
  // A demo added to the data later shows up here by itself, first in the grid.
  const rest = [...projects.filter((p) => p !== lead && !listed.includes(p)), ...listed]

  return (
    <section id="work" className="scroll-mt-18 bg-[var(--color-bg-secondary-dark)] py-20 sm:py-28">
      <Container>
        <SectionHeading
          dark
          title={`${words[projects.length] ?? projects.length} live demos. Open one and use it.`}
          description="Each is a working concept we built to show what your business could have."
        />

        {lead && (
          <a
            href={lead.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mb-5 grid overflow-hidden rounded-[28px] bg-[var(--color-navy)] text-white lg:grid-cols-[1fr_1.55fr]"
          >
            <span className="flex flex-col justify-end p-7 sm:p-10">
              <span className="font-[family-name:var(--font-heading)] text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Walk through a building in 3D</span>
              <span className="mt-4 max-w-md text-base leading-relaxed text-white/75">{lead.description}</span>
              <span className="mt-7 inline-flex items-center gap-2 font-semibold">
                Open the real estate demo
                <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </span>
            <span className="order-first block overflow-hidden lg:order-last">
              <img
                src={assetUrl('images/3d/real-estate.webp')}
                alt="3D apartment building from the real estate demo at golden hour"
                width={1500}
                height={1000}
                loading="lazy"
                className="h-full max-h-[460px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </span>
          </a>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => (
            <DemoTile key={p.slug} project={p} wide={i === 0 && rest.length % 3 === 1} />
          ))}
        </div>

        <Link to="/portfolio/" className="mt-10 inline-block font-semibold text-[var(--color-blue-dark)] underline decoration-2 underline-offset-4 hover:text-[var(--color-cyan-dark)]">
          Run any demo on this site, on a computer or phone screen
        </Link>
      </Container>
    </section>
  )
}
