import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd, faqJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FaqSection } from '../sections/FaqSection'
import { FinalCta } from '../sections/FinalCta'
import { Brand3D } from '../three/Brand3D'
import { assetUrl } from '../utils/assetUrl'
import type { IndustryId } from '../data/planner'

const faqs = [
  { q: 'Do you work with small businesses in Jaipur?', a: 'Yes. We work with small and growing businesses, startups, shops, restaurants, hotels, real estate businesses and schools.' },
  { q: 'Can you build a website for a local Jaipur business?', a: 'Yes, website development for local Jaipur businesses is one of our primary services, built with local search visibility in mind.' },
  { q: 'Do you offer digital marketing specifically for Jaipur businesses?', a: 'Yes, we offer digital marketing, SEO, and social media marketing strategies tailored to businesses targeting Jaipur and Rajasthan audiences.' },
  { q: 'Do I need to meet in person, or can we work remotely?', a: 'Both are possible. We can meet in Jaipur where it helps, and work fully online for clients across India and internationally.' },
]

const industries: [label: string, plan: IndustryId][] = [
  ['Startups', 'startup'],
  ['Shops and online brands', 'retail'],
  ['Restaurants and cafes', 'restaurant'],
  ['Hotels and homestays', 'hotel'],
  ['Real estate businesses', 'realestate'],
  ['Schools and coaching centres', 'education'],
  ['Clinics and doctors', 'clinic'],
  ['Service firms and agencies', 'services'],
]

const local = [
  ['Website development', 'website-development', 'web'],
  ['Software development', 'custom-software-development', 'custom'],
  ['Digital marketing', 'digital-marketing', 'marketing'],
  ['Social media marketing', 'social-media-marketing', 'social'],
] as const

export default function JaipurLanding() {
  return (
    <>
      <Seo
        title="Website Development and Digital Marketing Company in Jaipur"
        description="blinkbuild.studio is a website development and digital marketing company in Jaipur, Rajasthan, helping local businesses build modern websites, custom software, and digital marketing strategies."
        path="/website-development-company-jaipur/"
        jsonLd={[
          organizationJsonLd(),
          faqJsonLd(faqs),
          breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Jaipur', path: '/website-development-company-jaipur/' }]),
        ]}
      />

      <Container className="grid items-center gap-x-8 pt-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="lg:py-14">
          <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Jaipur', path: '/website-development-company-jaipur/' }]} />
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.5rem)] text-ink">Website development and digital marketing in Jaipur</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">We build websites and software for businesses in Jaipur, and help people nearby find them. Meet in person, or do it all online.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/plan/" className="h-13 !px-7 !text-base">Plan your project</Button>
            <Button to="/contact/" variant="secondary" className="h-13 !px-7 !text-base">Write to us</Button>
          </div>
        </div>
        <Brand3D kind="hotel" className="-mx-5 h-[78vw] max-h-[420px] sm:mx-0 lg:h-[540px] lg:max-h-none" />
      </Container>

      <section className="bg-tint py-20 sm:py-28">
        <Container className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="display text-4xl text-ink sm:text-5xl">Who we build for in Jaipur</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">Choose yours to start a plan.</p>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {industries.map(([label, plan]) => (
              <li key={label} className="border-t border-[#c9d4f2]">
                <Link to={`/plan/?for=${plan}`} className="group flex min-h-16 items-center justify-between gap-4 py-3 text-lg font-bold leading-snug text-ink hover:text-blue">
                  {label} <ArrowRight className="h-5 w-5 flex-shrink-0 text-blue transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="py-20 sm:py-28">
        <h2 className="display text-4xl text-ink sm:text-5xl">What we do here</h2>
        <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {local.map(([label, slug, object]) => (
            <li key={slug}>
              <Link to={`/${slug}/`} className="group block h-full rounded-[28px] bg-light p-5 transition-colors hover:bg-tint">
                <img src={assetUrl(`images/3d/${object}.webp`)} alt="" width={800} height={720} loading="lazy" className="w-full transition-transform duration-500 group-hover:-translate-y-1" />
                <span className="mt-3 block text-lg font-bold leading-snug text-ink group-hover:text-blue">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-lg text-muted">
          Based somewhere else? We also work online with businesses across India and abroad. <Link to="/contact/" className="font-semibold text-blue underline underline-offset-4">Write to us</Link>.
        </p>
      </Container>

      <FaqSection faqs={faqs} title="Questions from Jaipur" />
      <FinalCta />
    </>
  )
}
