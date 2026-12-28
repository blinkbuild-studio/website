import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Search } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { BlogCover } from '../components/BlogCover'
import { Highlight } from '../components/Highlight'
import { loadBlogIndex, formatDate, type BlogIndexItem } from '../lib/blogIndex'
import { score, tokens } from '../lib/search'
import { cn } from '../lib/cn'
import { FinalCta } from '../sections/FinalCta'

const PAGE_SIZE = 12
const count = (n: number) => n.toLocaleString('en-IN')

export default function BlogIndex() {
  const [params, setParams] = useSearchParams()
  const [posts, setPosts] = useState<BlogIndexItem[]>([])
  const [status, setStatus] = useState<'loading' | 'ok' | 'failed'>('loading')
  const results = useRef<HTMLDivElement>(null)
  const q = params.get('q') ?? ''
  const topic = params.get('topic') ?? ''
  const [typed, setTyped] = useState(q)

  const load = () => {
    setStatus('loading')
    loadBlogIndex().then((p) => { setPosts(p); setStatus('ok') }).catch(() => setStatus('failed'))
  }
  useEffect(load, [])
  useEffect(() => setTyped((t) => (t.trim() === q ? t : q)), [q])

  /** Search, topic and page live in the address, so a result list can be shared or reopened. */
  const update = (change: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(change)) v ? next.set(k, v) : next.delete(k)
    if (!('page' in change)) next.delete('page')
    setParams(next, { replace: !('page' in change), preventScrollReset: true })
  }

  const words = useMemo(() => tokens(q), [q])
  const matching = useMemo(() => {
    if (!words.length) return posts
    return posts
      .map((p) => ({ p, s: score(words, [[p.title, 10], [p.category, 5], [p.tags.join(' '), 5], [p.excerpt, 3]]) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.p)
  }, [posts, words])
  const topics = useMemo(() => [...new Set(posts.map((p) => p.category))].sort(), [posts])
  const inTopic = (t: string) => matching.filter((p) => p.category === t).length
  const list = topic ? matching.filter((p) => p.category === topic) : matching
  // The plain list opens with its newest article shown large, on top of a full page of cards.
  const lead = !q && !topic ? list[0] : undefined
  const rest = lead ? list.slice(1) : list
  const pages = Math.max(1, Math.ceil(rest.length / PAGE_SIZE))
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pages)
  const cards = rest.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const turn = (n: number) => {
    update({ page: n > 1 ? String(n) : '' })
    results.current?.scrollIntoView({ block: 'start' })
    results.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <Seo
        title="Blog"
        description="Practical articles on websites, custom software, CRM, automation, local SEO and digital marketing for businesses in Jaipur and across India."
        path="/blog/"
        jsonLd={[organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog/' }])]}
      />

      <Container className="pb-20 pt-14 sm:pb-28 sm:pt-20">
        <h1 className="display max-w-4xl text-[clamp(2.6rem,6.4vw,5.25rem)] text-ink">Find an answer for your business</h1>
        <div className="relative mt-9 max-w-3xl">
          <Search className="pointer-events-none absolute left-6 top-1/2 h-6 w-6 -translate-y-1/2 text-blue" aria-hidden="true" />
          <input
            type="search"
            value={typed}
            onChange={(e) => { setTyped(e.target.value); update({ q: e.target.value.trim() }) }}
            aria-label="Search the articles"
            placeholder="Try clinic website or GST"
            className="h-16 w-full rounded-full border-2 border-navy bg-white pl-16 pr-6 text-lg text-ink placeholder:text-[#5f678c] focus:border-blue focus:outline-2 focus:outline-blue sm:h-18 sm:text-xl"
          />
        </div>

        <div role="group" aria-label="Topic" className="no-scrollbar mt-6 flex min-h-13 gap-2 overflow-x-auto py-1 sm:flex-wrap">
          {status === 'ok' && ['', ...topics].map((t) => {
            const n = t ? inTopic(t) : matching.length
            return (
              <button key={t} type="button" aria-pressed={topic === t} disabled={n === 0 && topic !== t} onClick={() => update({ topic: t })} className={cn('h-11 flex-shrink-0 rounded-full px-5 text-[15px] font-semibold transition-colors disabled:opacity-45', topic === t ? 'bg-navy text-white' : 'bg-light text-muted enabled:hover:bg-tint enabled:hover:text-ink')}>
                {t || 'All topics'} <span className="font-normal">{count(n)}</span>
              </button>
            )
          })}
        </div>

        <div ref={results} tabIndex={-1} className="scroll-mt-24 pt-8 outline-none">
          <p role="status" className="mb-6 min-h-6 text-[15px] text-muted">
            {status === 'loading' && 'Loading the articles'}
            {status === 'ok' && (q ? `${count(list.length)} ${list.length === 1 ? 'article' : 'articles'} for “${q}”` : `${count(list.length)} articles, newest first`)}
          </p>

          {status === 'failed' && (
            <div className="rounded-[28px] bg-light p-10 text-center">
              <p className="text-xl font-bold text-ink">The articles could not load.</p>
              <p className="mt-2 text-muted">Check your connection and try again.</p>
              <Button onClick={load} className="mt-6">Try again</Button>
            </div>
          )}
          {status === 'loading' && (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[1200/630] animate-pulse rounded-[22px] bg-tint" />)}
            </div>
          )}
          {status === 'ok' && list.length === 0 && (
            <div className="rounded-[28px] bg-light p-10 text-center">
              <p className="text-xl font-bold text-ink">No article matches that.</p>
              <p className="mt-2 text-muted">Try fewer words, or ask us directly.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button onClick={() => { setTyped(''); setParams({}, { replace: true }) }}>Show all articles</Button>
                <Button to="/contact/" variant="secondary">Ask a question</Button>
              </div>
            </div>
          )}

          {lead && page === 1 && (
            <Link to={`/blog/${lead.slug}/`} className="group mb-14 grid items-center gap-x-10 gap-y-5 lg:grid-cols-[1.35fr_1fr]">
              <BlogCover slug={lead.slug} className="rounded-[28px]" eager />
              <span>
                <span className="block text-[15px] font-semibold text-violet">{lead.category}</span>
                <span className="display mt-2 block text-3xl text-ink group-hover:text-blue sm:text-[2.6rem]">{lead.title}</span>
                <span className="mt-4 block text-lg leading-relaxed text-muted">{lead.excerpt}</span>
                <span className="mt-4 block text-[15px] text-muted">{formatDate(lead.date)}, {lead.readTime}</span>
              </span>
            </Link>
          )}

          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((p) => (
              <li key={p.slug}>
                <Link to={`/blog/${p.slug}/`} className="group block">
                  <BlogCover slug={p.slug} />
                  <span className="mt-4 block text-sm font-semibold text-violet">{p.category}</span>
                  <span className="mt-1.5 block font-heading text-xl font-bold leading-snug text-ink group-hover:text-blue"><Highlight text={p.title} words={words} /></span>
                  <span className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-muted"><Highlight text={p.excerpt} words={words} /></span>
                  <span className="mt-3 block text-sm text-muted">{formatDate(p.date)}, {p.readTime}</span>
                </Link>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <nav aria-label="Pages of articles" className="mt-16 flex items-center justify-between gap-1 border-t border-line pt-6 sm:justify-center sm:gap-8">
              <button type="button" disabled={page <= 1} onClick={() => turn(page - 1)} className="inline-flex h-12 items-center gap-2 rounded-full px-3 font-semibold text-ink enabled:hover:bg-tint disabled:opacity-40 sm:px-5">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Newer
              </button>
              <label className="flex items-center gap-2 text-[15px] text-muted">
                Page
                <select value={page} onChange={(e) => turn(Number(e.target.value))} className="h-11 rounded-xl border border-[#8b95bb] bg-white px-2 font-semibold text-ink">
                  {Array.from({ length: pages }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                </select>
                of {pages}
              </label>
              <button type="button" disabled={page >= pages} onClick={() => turn(page + 1)} className="inline-flex h-12 items-center gap-2 rounded-full px-3 font-semibold text-ink enabled:hover:bg-tint disabled:opacity-40 sm:px-5">
                Older <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </Container>

      <FinalCta />
    </>
  )
}
