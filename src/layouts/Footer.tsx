import { Link } from 'react-router-dom'
import { Container } from '../components/ui'
import { InstagramIcon } from '../components/InstagramIcon'
import { Logo } from '../components/Logo'
import { site, footerLinks } from '../data/site'
import { softwareServices, marketingServices } from '../data/services'

const linkClass = 'inline-block py-1.5 text-[15px] text-muted hover:text-blue'

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="text-[15px] font-bold tracking-normal text-ink">{title}</h2>
      <ul className="mt-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link to={l.href} className={linkClass}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-light pb-8 pt-16">
      <Container>
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.7fr_0.8fr_1.2fr_1fr]">
          <div>
            <p className="flex items-center gap-2.5 text-lg font-bold text-ink">
              <Logo />
              <span>blinkbuild<span className="text-gradient">.studio</span></span>
            </p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">{site.description}</p>
            <a href={`mailto:${site.email}`} className="mt-5 inline-block py-1.5 font-semibold text-ink underline decoration-lilac decoration-2 underline-offset-4 hover:text-blue">{site.email}</a>
            <div>
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-ink hover:text-blue">
                <InstagramIcon className="h-5 w-5" aria-hidden="true" /> {site.instagramHandle}
              </a>
            </div>
          </div>
          <Column title="Explore" links={footerLinks.explore} />
          <Column title="Websites and software" links={softwareServices.map((s) => ({ label: s.title, href: `/${s.slug}/` }))} />
          <Column title="Marketing" links={marketingServices.map((s) => ({ label: s.title, href: `/${s.slug}/` }))} />
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} blinkbuild.studio, Jaipur, India</p>
          <div className="flex gap-6">
            {footerLinks.legal.map((l) => (
              <Link key={l.href} to={l.href} className="py-1.5 hover:text-blue">{l.label}</Link>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  )
}
