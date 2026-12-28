import { Link, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { DeviceFrame } from '../components/DeviceFrame'
import { Brand3D } from '../three/Brand3D'
import { getProjectBySlug, projects } from '../data/projects'
import { demoObjects, demoPicture } from '../data/demoObjects'
import { FinalCta } from '../sections/FinalCta'
import { assetUrl } from '../utils/assetUrl'
import NotFound from './NotFound'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = slug ? getProjectBySlug(slug) : undefined
  if (!project) return <NotFound />

  const object = demoObjects[project.slug]
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  const planLink = `/plan/?like=${project.slug}`

  return (
    <>
      <Seo
        title={`${project.name}: ${project.industry} demo`}
        description={project.shortDescription}
        path={`/portfolio/${project.slug}/`}
        image={project.image}
        jsonLd={[
          organizationJsonLd(),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Demos', path: '/portfolio/' },
            { name: project.name, path: `/portfolio/${project.slug}/` },
          ]),
        ]}
      />

      <Container className="grid items-center gap-x-10 gap-y-4 pt-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="lg:py-10">
          <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Demos', path: '/portfolio/' }, { name: project.name, path: `/portfolio/${project.slug}/` }]} />
          <h1 className="display text-[clamp(2.5rem,5.8vw,4.75rem)] text-ink">{project.name}</h1>
          <p className="mt-3 text-lg font-bold text-violet">Concept project for {project.industry.toLowerCase().replace('b2b', 'B2B')}</p>
          <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-muted">{project.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={project.liveUrl} className="h-13 !px-7 !text-base">Open the demo <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Button>
            <Button to={planLink} variant="secondary" className="h-13 !px-7 !text-base">Plan something like this</Button>
          </div>
        </div>
        {object ? (
          <Brand3D kind={object} className="-mx-5 h-[74vw] max-h-[400px] sm:mx-0 lg:h-[500px] lg:max-h-none" />
        ) : (
          <img src={assetUrl(demoPicture(project))} alt="" className="mb-6 w-full rounded-[28px] object-cover" />
        )}
      </Container>

      <section className="bg-tint py-12 sm:py-16">
        <Container className="max-w-6xl">
          <DeviceFrame project={project} />
        </Container>
      </section>

      <Container className="grid gap-x-16 gap-y-12 py-20 sm:py-28 lg:grid-cols-2">
        <div>
          <h2 className="display text-3xl text-ink sm:text-4xl">The problem</h2>
          <p className="mt-5 text-xl leading-relaxed text-muted">{project.problem}</p>
        </div>
        <div>
          <h2 className="display text-3xl text-ink sm:text-4xl">Our answer</h2>
          <p className="mt-5 text-xl leading-relaxed text-muted">{project.solution}</p>
        </div>
      </Container>

      <section className="bg-navy py-20 text-white sm:py-24">
        <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Things to try in the demo</h2>
            <p className="mt-5 leading-relaxed text-white/75">Built with {project.technology.join(', ')}. The data inside is made up.</p>
          </div>
          <ul>
            {project.features.map((f) => (
              <li key={f} className="flex gap-4 border-t border-white/20 py-5 text-lg leading-snug last:border-b">
                <span aria-hidden="true" className="mt-1.5 h-3.5 w-3.5 flex-shrink-0 rounded-[3px] bg-sky" />{f}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Link to={`/portfolio/${next.slug}/`} className="group block bg-light">
        <Container className="flex items-center justify-between gap-6 py-10 sm:py-14">
          <span>
            <span className="block font-semibold text-muted">Next demo</span>
            <span className="display mt-1 flex items-center gap-3 text-3xl text-ink group-hover:text-blue sm:text-5xl">
              {next.name} <ArrowRight className="h-7 w-7 flex-shrink-0 transition-transform group-hover:translate-x-2" aria-hidden="true" />
            </span>
          </span>
          <img src={assetUrl(demoPicture(next))} alt="" width={800} height={720} loading="lazy" className="h-24 w-28 flex-shrink-0 rounded-xl object-contain sm:h-40 sm:w-44" />
        </Container>
      </Link>

      <FinalCta />
    </>
  )
}
