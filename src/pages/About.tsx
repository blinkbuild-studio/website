import { Seo, organizationJsonLd, breadcrumbJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { Brand3D } from '../three/Brand3D'
import { WhyChooseUs } from '../sections/WhyChooseUs'
import { Process } from '../sections/Process'
import { FinalCta } from '../sections/FinalCta'
import { projects } from '../data/projects'
import { assetUrl } from '../utils/assetUrl'

const sides = [
  { object: 'custom', title: 'The software side', text: 'Websites, web and mobile apps, CRM, billing and stock systems, and the automation that joins them together.' },
  { object: 'marketing', title: 'The marketing side', text: 'A clear plan for Instagram, Facebook and search, so the right people find what was built.' },
]

export default function About() {
  return (
    <>
      <Seo
        title="About"
        description="blinkbuild.studio is a Jaipur-based freelance software developer and digital marketer helping businesses across India and internationally build custom software and stronger online visibility."
        path="/about/"
        jsonLd={[organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about/' }])]}
      />

      <Container className="grid items-center gap-x-8 pt-12 lg:grid-cols-[1.25fr_1fr] lg:pt-0">
        <div className="lg:py-20">
          <h1 className="display text-[clamp(2.6rem,6vw,5rem)] text-ink">One person for the code and the customers</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            blinkbuild.studio is how I work as a freelance software developer and digital marketer in Jaipur. You talk to the person who does the work.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/plan/" className="h-13 !px-7 !text-base">Plan your project</Button>
            <Button to="/portfolio/" variant="secondary" className="h-13 !px-7 !text-base">Try the demos</Button>
          </div>
        </div>
        <Brand3D kind="logo" className="-mx-5 h-[78vw] max-h-[420px] sm:mx-0 lg:h-[560px] lg:max-h-none" />
      </Container>

      <section className="bg-navy py-20 text-white sm:py-28">
        <Container>
          <h2 className="display max-w-3xl text-4xl sm:text-[3.4rem]">A good website nobody visits is only half the job</h2>
          <div className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
            {sides.map((s) => (
              <div key={s.object}>
                <img src={assetUrl(`images/3d/${s.object}.webp`)} alt="" width={800} height={720} loading="lazy" className="w-full max-w-[320px]" />
                <h3 className="mt-4 text-2xl font-extrabold">{s.title}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-white/75">{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-20 sm:py-28">
        <div className="max-w-3xl space-y-6 text-xl leading-relaxed text-ink sm:text-2xl sm:leading-relaxed">
          <p>I work with small businesses, startups, shops, restaurants, hotels, clinics, schools and service firms. In Jaipur we can meet in person. Everywhere else we work online.</p>
          <p>The order stays the same each time: understand the business first, then choose the technology. If a simple website is enough, that is what I will suggest.</p>
          <p>You do not have to take my word for the quality. All {projects.length} demos on this site are open, so you can use them before we ever speak.</p>
        </div>
      </Container>

      <WhyChooseUs />
      <Process />
      <FinalCta />
    </>
  )
}
