import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { DeviceFrame } from '../components/DeviceFrame'
import { projects, projectCategories } from '../data/projects'
import { demoPicture } from '../data/demoObjects'
import { FinalCta } from '../sections/FinalCta'
import { score, tokens } from '../lib/search'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'

export default function Portfolio() {
  const [params, setParams] = useSearchParams()
  const [type, setType] = useState<string>('All')
  const [q, setQ] = useState('')
  const stage = useRef<HTMLDivElement>(null)

  const shown = useMemo(() => {
    const words = tokens(q)
    return projects.filter(
      (p) => (type === 'All' || p.category === type) && (!words.length || score(words, [[p.name, 10], [p.industry, 6], [p.shortDescription, 4], [p.features.join(' '), 2]]) > 0),
    )
  }, [type, q])
  const current = shown.find((p) => p.slug === params.get('demo')) ?? shown[0]

  const pick = (slug: string) => {
    setParams({ demo: slug }, { replace: true, preventScrollReset: true })
    const el = stage.current
    if (el && el.getBoundingClientRect().top < 72) el.scrollIntoView({ block: 'start' })
  }

  // On phones the demo buttons are a sideways strip, so keep the chosen one in view.
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const s = strip.current
    const b = s?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (s && b && s.scrollWidth > s.clientWidth) s.scrollTo({ left: b.offsetLeft - s.clientWidth / 2 + b.offsetWidth / 2 })
  }, [current?.slug])

  return (
    <>
      <Seo
        title="Demos you can use"
        description="Working website and software demos by blinkbuild.studio. Run an online store, a booking site, a CRM or a billing app right on the page."
        path="/portfolio/"
        image={projects[0].image}
        jsonLd={[organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Demos', path: '/portfolio/' }])]}
      />

      <Container className="pt-14 sm:pt-20">
        <h1 className="display max-w-4xl text-[clamp(2.6rem,6.4vw,5.25rem)] text-ink">Try before you talk to us</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">{projects.length} concept projects, all running. Choose one and use it right here. The data inside is made up.</p>

        <div className="mt-9 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Type of demo" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {['All', ...projectCategories].map((c) => (
              <button key={c} type="button" onClick={() => setType(c)} aria-pressed={type === c} className={cn('h-11 flex-shrink-0 rounded-full px-5 text-[15px] font-semibold transition-colors', type === c ? 'bg-navy text-white' : 'bg-light text-muted hover:bg-tint hover:text-ink')}>
                {c}
              </button>
            ))}
          </div>
          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a demo" placeholder="Try booking or GST" className="h-12 w-full rounded-full border border-[#8b95bb] bg-white pl-11 pr-4 text-base text-ink placeholder:text-[#5f678c] focus:border-blue focus:outline-2 focus:outline-blue" />
          </div>
        </div>
        <p role="status" className="sr-only">{shown.length} demos shown</p>
      </Container>

      <div ref={stage} className="scroll-mt-18 bg-tint py-10 mt-8 sm:py-14">
        <Container>
          {current ? (
            <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[300px_1fr]">
              <div ref={strip} role="group" aria-label="Demos" className="no-scrollbar relative -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:p-0">
                {shown.map((p) => (
                  <button key={p.slug} type="button" aria-pressed={p.slug === current.slug} onClick={() => pick(p.slug)} className={cn('flex min-h-16 w-[210px] flex-shrink-0 items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors lg:w-full', p.slug === current.slug ? 'bg-white shadow-[0_10px_30px_-18px_rgba(11,18,64,0.5)]' : 'hover:bg-white/60')}>
                    <img src={assetUrl(demoPicture(p))} alt="" width={800} height={720} loading="lazy" className="h-12 w-14 flex-shrink-0 rounded-lg object-contain" />
                    <span className="min-w-0">
                      <span className="block font-bold leading-tight text-ink">{p.name.replace('blinkbuild ', '')}</span>
                      <span className="mt-0.5 block truncate text-sm text-muted">{p.industry}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="min-w-0">
                <DeviceFrame project={current} />
                <div className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-[1.3fr_1fr]">
                  <div>
                    <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">{current.name}</h2>
                    <p className="mt-2 text-[17px] leading-relaxed text-muted">{current.shortDescription}</p>
                  </div>
                  <div className="flex flex-col items-start gap-1">
                    <Button to={`/plan/?like=${current.slug}`} className="h-12">Plan something like this</Button>
                    <Link to={`/portfolio/${current.slug}/`} className="inline-flex min-h-11 items-center font-semibold text-blue underline decoration-2 underline-offset-4 hover:text-violet">How this demo was planned</Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-xl font-bold text-ink">No demo matches that search.</p>
              <p className="mt-2 text-muted">We may still be able to build it. Tell us what you had in mind.</p>
              <div className="mt-6 flex justify-center gap-3">
                <Button onClick={() => { setQ(''); setType('All') }}>Show all demos</Button>
                <Button to="/plan/" variant="secondary">Plan your project</Button>
              </div>
            </div>
          )}
        </Container>
      </div>

      <Container className="py-20 sm:py-28">
        <h2 className="display text-3xl text-ink sm:text-4xl">Every demo, and the problem behind it</h2>
        <ul className="mt-8">
          {projects.map((p) => (
            <li key={p.slug} className="border-t border-line last:border-b">
              <Link to={`/portfolio/${p.slug}/`} className="group grid gap-x-8 gap-y-1 py-6 md:grid-cols-[1fr_2fr_24px] md:items-baseline">
                <span className="text-xl font-bold text-ink group-hover:text-blue">{p.industry}</span>
                <span className="leading-relaxed text-muted">{p.problem}</span>
                <ArrowRight className="hidden h-5 w-5 self-center text-blue transition-transform group-hover:translate-x-1 md:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <FinalCta />
    </>
  )
}
