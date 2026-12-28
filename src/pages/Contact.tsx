import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd } from '../seo/Seo'
import { Container } from '../components/ui'
import { ContactForm } from './ContactForm'
import { site } from '../data/site'

export default function Contact() {
  return (
    <>
      <Seo
        title="Contact"
        description="Tell blinkbuild.studio about your website, software or marketing project. Based in Jaipur, working with clients across India and internationally."
        path="/contact/"
        jsonLd={[organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact/' }])]}
      />
      <Container className="grid gap-x-16 gap-y-10 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1fr_1.25fr] lg:pb-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="display text-[clamp(2.6rem,5.4vw,4.5rem)] text-ink">Tell us what you want to build</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">A few lines are enough. We read it, then reply to your email with questions or a quote.</p>
          <Link to="/plan/" className="group mt-8 flex max-w-md items-center justify-between gap-4 rounded-3xl bg-tint-violet p-5 sm:p-6">
            <span>
              <span className="block text-lg font-bold text-ink">Not sure what to write?</span>
              <span className="mt-1 block text-[15px] leading-relaxed text-muted">Pick what you need in the planner and it writes the message for you.</span>
            </span>
            <ArrowRight className="h-6 w-6 flex-shrink-0 text-violet transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <dl className="mt-10 space-y-5">
            <div>
              <dt className="text-sm text-muted">Email</dt>
              <dd><a href={`mailto:${site.email}`} className="inline-block py-1 text-lg font-bold text-ink underline decoration-lilac decoration-2 underline-offset-4 hover:text-blue">{site.email}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Instagram</dt>
              <dd><a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-lg font-bold text-ink underline decoration-lilac decoration-2 underline-offset-4 hover:text-blue">{site.instagramHandle}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Based in</dt>
              <dd className="py-1 text-lg font-bold text-ink">{site.location.city}, {site.location.state}, {site.location.country}</dd>
            </div>
          </dl>
        </div>
        <ContactForm />
      </Container>
    </>
  )
}
