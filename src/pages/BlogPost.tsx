import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Check, Link2 } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd, articleJsonLd, faqJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { BlogCover } from '../components/BlogCover'
import { Accordion } from '../components/Accordion'
import type { BlogPost as BlogPostType } from '../data/blog'
import { formatDate } from '../lib/blogIndex'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'
import { FinalCta } from '../sections/FinalCta'
import NotFound from './NotFound'

type FullBlogPost = BlogPostType & {
  keyTakeaways?: string[]
  checklist?: string[]
  relatedPosts?: { slug: string; title: string; excerpt: string }[]
}

/** A thin line under the header that fills as you read. */
function ReadingProgress({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const update = () => {
      const el = target.current
      if (!el || !bar.current) return
      const r = el.getBoundingClientRect()
      const done = Math.min(1, Math.max(0, (72 - r.top) / Math.max(1, r.height - window.innerHeight + 72)))
      bar.current.style.transform = `scaleX(${done})`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [target])
  return <div ref={bar} aria-hidden="true" className="fixed inset-x-0 top-18 z-40 h-[3px] origin-left bg-gradient-to-r from-blue to-violet" style={{ transform: 'scaleX(0)' }} />
}

/** Follows which section is on screen, for the contents list. */
function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState(ids[0] ?? '')
  const key = ids.join()
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setCurrent(top.target.id)
      },
      { rootMargin: '-90px 0px -65% 0px' },
    )
    key.split(',').forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [key])
  return current
}

function CopyLink() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(window.location.href.split('#')[0]); setState('copied') } catch { setState('failed') }
        setTimeout(() => setState('idle'), 2500)
      }}
      className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-ink ring-1 ring-line hover:bg-tint"
    >
      {state === 'copied' ? <Check className="h-4 w-4 text-blue" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
      <span aria-live="polite">{state === 'copied' ? 'Link copied' : state === 'failed' ? 'Copy it from the address bar' : 'Copy link'}</span>
    </button>
  )
}

function Article({ post }: { post: FullBlogPost }) {
  const article = useRef<HTMLElement>(null)
  const toc = [
    ...post.sections.flatMap((s, i) => (s.heading ? [{ id: `section-${i}`, heading: s.heading }] : [])),
    ...(post.checklist?.length ? [{ id: 'checklist', heading: 'Checklist' }] : []),
    ...(post.faqs?.length ? [{ id: 'questions', heading: 'Questions' }] : []),
  ]
  const current = useCurrentSection(toc.map((t) => t.id))
  const related = post.relatedPosts ?? []

  return (
    <>
      <ReadingProgress target={article} />
      <Container className="pt-8 sm:pt-12">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog/' }, { name: post.title, path: `/blog/${post.slug}/` }]} />
        <div className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <Link to={`/blog/?topic=${encodeURIComponent(post.category)}`} className="inline-block py-1 font-bold text-violet hover:underline">{post.category}</Link>
            <h1 className="display mt-2 text-[clamp(2.1rem,4.6vw,3.75rem)] text-ink">{post.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">{post.excerpt}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px] text-muted">
              <span>{post.author}, <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.readTime}</span>
              <CopyLink />
            </div>
          </div>
          <BlogCover slug={post.slug} className="rounded-[28px]" eager />
        </div>
      </Container>

      <Container className="grid gap-x-16 pb-20 pt-12 sm:pt-16 lg:grid-cols-[250px_minmax(0,720px)]">
        {toc.length >= 3 && (
          <nav aria-label="In this article" className="hidden lg:block">
            <ol className="sticky top-28 max-h-[calc(100vh-150px)] space-y-0.5 overflow-y-auto border-l-2 border-line">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} aria-current={current === t.id ? 'location' : undefined} className={cn('-ml-0.5 block border-l-2 py-2 pl-4 text-[15px] leading-snug transition-colors', current === t.id ? 'border-blue font-semibold text-ink' : 'border-transparent text-muted hover:text-blue')}>
                    {t.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <article ref={article} className="min-w-0 lg:col-start-2">
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <aside className="mb-12 rounded-[28px] bg-tint p-6 sm:p-9">
              <h2 className="text-2xl font-extrabold text-ink">In short</h2>
              <ul className="mt-5 space-y-4">
                {post.keyTakeaways.map((t) => (
                  <li key={t} className="flex gap-4 text-[17px] leading-relaxed text-ink">
                    <span aria-hidden="true" className="mt-2 h-3 w-3 flex-shrink-0 rounded-[3px] bg-blue" />{t}
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {toc.length >= 3 && (
            <details className="mb-10 rounded-2xl border border-line px-5 lg:hidden">
              <summary className="cursor-pointer py-4 font-bold text-ink">In this article</summary>
              <ol className="pb-4">
                {toc.map((t) => (
                  <li key={t.id}><a href={`#${t.id}`} className="block py-2.5 leading-snug text-muted">{t.heading}</a></li>
                ))}
              </ol>
            </details>
          )}

          {post.sections.map((s, i) => (
            <section key={i} id={s.heading ? `section-${i}` : undefined} className="mb-11 scroll-mt-28">
              {s.heading && <h2 className="mb-4 text-[1.75rem] font-extrabold leading-tight text-ink">{s.heading}</h2>}
              {s.paragraphs.map((p, j) => (
                <p key={j} className="mb-5 text-lg leading-[1.75] text-[#333b63]">{p}</p>
              ))}
            </section>
          ))}

          {post.checklist && post.checklist.length > 0 && (
            <section id="checklist" className="mb-12 scroll-mt-28 rounded-[28px] bg-navy p-6 text-white sm:p-9">
              <h2 className="text-2xl font-extrabold">Checklist</h2>
              <ol className="mt-5">
                {post.checklist.map((c, i) => (
                  <li key={c} className="border-t border-white/20 first:border-0">
                    <label className="flex cursor-pointer gap-4 py-4 text-[17px] leading-relaxed has-checked:text-white/60 has-checked:line-through">
                      <input type="checkbox" className="mt-1 h-5 w-5 flex-shrink-0 accent-[#2b97f3]" aria-label={`Step ${i + 1}: ${c}`} />{c}
                    </label>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {post.faqs && post.faqs.length > 0 && (
            <section id="questions" className="scroll-mt-28">
              <h2 className="mb-5 text-[1.75rem] font-extrabold text-ink">Questions</h2>
              <Accordion items={post.faqs} />
            </section>
          )}

          <div className="mt-12 flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-tint-violet p-6 sm:p-9">
            <p className="max-w-sm text-xl font-bold leading-snug text-ink">Want this for your business? Turn it into a written brief.</p>
            <Button to="/plan/" className="h-13 !px-7 !text-base">Plan your project</Button>
          </div>
        </article>
      </Container>

      {related.length > 0 && (
        <section className="bg-light py-16 sm:py-20">
          <Container>
            <h2 className="display text-3xl text-ink sm:text-4xl">Read next</h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <Link key={p.slug} to={`/blog/${p.slug}/`} className="group block">
                  <BlogCover slug={p.slug} />
                  <span className="mt-4 block font-heading text-xl font-bold leading-snug text-ink group-hover:text-blue">{p.title}</span>
                  <span className="mt-2 block text-[15px] leading-relaxed text-muted">{p.excerpt}</span>
                </Link>
              ))}
            </div>
            <Link to="/blog/" className="mt-10 inline-block py-2 font-semibold text-blue underline decoration-2 underline-offset-4 hover:text-violet">All articles</Link>
          </Container>
        </section>
      )}

      <FinalCta />
    </>
  )
}

export default function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState<FullBlogPost | null>(null)
  const [status, setStatus] = useState<'loading' | 'ok' | 'notfound' | 'failed'>('loading')

  useEffect(() => {
    let active = true
    setStatus('loading')
    fetch(assetUrl(`data/posts/${slug}.json`))
      .then((res) => {
        // A missing article can come back as the site's own HTML page instead of a 404.
        if (res.status === 404 || !res.headers.get('content-type')?.includes('json')) return null
        if (!res.ok) throw new Error('Could not load the article')
        return res.json() as Promise<FullBlogPost>
      })
      .then((data) => {
        if (!active) return
        setPost(data)
        setStatus(data ? 'ok' : 'notfound')
      })
      .catch(() => active && setStatus('failed'))
    return () => {
      active = false
    }
  }, [slug])

  if (status === 'notfound') return <NotFound />
  if (status === 'failed')
    return (
      <Container className="py-28 text-center">
        <h1 className="display text-4xl text-ink">This article could not load</h1>
        <p className="mt-4 text-lg text-muted">Check your connection and try again.</p>
        <Button onClick={() => window.location.reload()} className="mt-8">Try again</Button>
      </Container>
    )
  if (status === 'loading' || !post)
    return (
      <Container className="min-h-screen pt-28">
        <div role="status" aria-label="Loading the article" className="grid gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <div className="h-12 w-11/12 animate-pulse rounded-xl bg-tint" />
            <div className="mt-4 h-12 w-2/3 animate-pulse rounded-xl bg-tint" />
          </div>
          <div className="aspect-[1200/630] animate-pulse rounded-[28px] bg-tint" />
        </div>
      </Container>
    )

  return (
    <>
      <Seo
        title={post.title}
        description={post.metaDescription}
        path={`/blog/${post.slug}/`}
        image="images/og/blog.jpg"
        jsonLd={[
          organizationJsonLd(),
          articleJsonLd(post),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog/' },
            { name: post.title, path: `/blog/${post.slug}/` },
          ]),
          ...(post.faqs && post.faqs.length > 0 ? [faqJsonLd(post.faqs)] : []),
        ]}
      />
      <Article post={post} />
    </>
  )
}
