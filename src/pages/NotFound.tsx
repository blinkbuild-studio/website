import { Link } from 'react-router-dom'
import { Seo } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { Brand3D } from '../three/Brand3D'

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="This page does not exist." path="/404/" noIndex />
      <Container className="grid min-h-[70vh] items-center gap-x-10 py-14 lg:grid-cols-2">
        <div>
          <h1 className="display text-[clamp(2.6rem,6vw,4.75rem)] text-ink">This page is not here</h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">It may have moved, or the address has a typing mistake. The search button at the top looks through everything on the site.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button to="/" className="h-12">Go to the home page</Button>
            <Link to="/portfolio/" className="px-4 py-3 font-semibold text-blue hover:text-violet">See the demos</Link>
          </div>
        </div>
        <Brand3D kind="web" className="h-[320px] lg:h-[460px]" />
      </Container>
    </>
  )
}
