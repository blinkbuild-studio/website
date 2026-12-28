import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { services } from '../data/services'
import { projects } from '../data/projects'
import { demoPicture } from '../data/demoObjects'
import { loadBlogIndex, type BlogIndexItem } from '../lib/blogIndex'
import { score, tokens } from '../lib/search'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'
import { Highlight } from './Highlight'

type Hit = { group: string; title: string; detail: string; to: string; image?: string }

const pages: Hit[] = [
  { group: 'Pages', title: 'Plan your project', detail: 'Choose what you need and get a written brief', to: '/plan/' },
  { group: 'Pages', title: 'Contact', detail: 'Send us a message about your project', to: '/contact/' },
  { group: 'Pages', title: 'All services', detail: 'Websites, software and marketing', to: '/services/' },
  { group: 'Pages', title: 'All demos', detail: 'Try working websites and software', to: '/portfolio/' },
  { group: 'Pages', title: 'About', detail: 'Who is behind blinkbuild.studio', to: '/about/' },
  { group: 'Pages', title: 'Work with us in Jaipur', detail: 'Website development and marketing in Jaipur', to: '/website-development-company-jaipur/' },
]
const serviceHits: (Hit & { extra: string })[] = services.map((s) => ({ group: 'Services', title: s.title, detail: s.shortDescription, to: `/${s.slug}/`, image: `images/3d/${s.object}.webp`, extra: s.problems.join(' ') }))
const demoHits: (Hit & { extra: string })[] = projects.map((p) => ({ group: 'Demos', title: p.name, detail: p.shortDescription, to: `/portfolio/${p.slug}/`, image: demoPicture(p), extra: `${p.industry} ${p.category} ${p.features.join(' ')}` }))

function find(q: string, posts: BlogIndexItem[]): { hits: Hit[]; articles: number } {
  const words = tokens(q)
  if (!words.length) return { hits: [pages[0], pages[1], ...serviceHits.slice(0, 3), ...demoHits.slice(0, 3)], articles: 0 }
  const best = <T extends Hit>(list: T[], extra: (t: T) => string, max: number) =>
    list
      .map((h) => ({ h, s: score(words, [[h.title, 10], [h.detail, 4], [extra(h), 2]]) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, max)
      .map((x) => x.h)
  const found = posts
    .map((p) => ({ p, s: score(words, [[p.title, 10], [p.category, 5], [p.tags.join(' '), 5], [p.excerpt, 3]]) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
  return {
    hits: [
      ...best(serviceHits, (h) => h.extra, 4),
      ...best(demoHits, (h) => h.extra, 4),
      ...best(pages, () => '', 3),
      ...found.slice(0, 5).map(({ p }) => ({ group: 'Articles', title: p.title, detail: `${p.category}, ${p.readTime}`, to: `/blog/${p.slug}/` })),
    ],
    articles: found.length,
  }
}

/** Search across services, demos, pages and every article. Opens with the header button, Ctrl K or the / key. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const id = useId()
  const [q, setQ] = useState('')
  const [posts, setPosts] = useState<BlogIndexItem[]>([])
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) {
      setQ('')
      setActive(0)
      d.showModal()
      loadBlogIndex().then((p) => { setPosts(p); setFailed(false) }).catch(() => setFailed(true))
    } else if (!open && d.open) d.close()
  }, [open])

  const { hits, articles } = useMemo(() => find(q, posts), [q, posts])
  const words = tokens(q)
  const options: Hit[] = articles > 5 ? [...hits, { group: 'Articles', title: `See all ${articles.toLocaleString('en-IN')} matching articles`, detail: '', to: `/blog/?q=${encodeURIComponent(q.trim())}` }] : hits

  const go = (to: string) => {
    onClose()
    navigate(to)
  }
  const move = (n: number) => {
    const next = (active + n + options.length) % Math.max(options.length, 1)
    setActive(next)
    list.current?.querySelector(`[data-i="${next}"]`)?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Search the site"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 mx-auto mt-[max(12px,8vh)] w-[min(680px,calc(100vw-24px))] max-w-none overflow-hidden rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="flex max-h-[min(640px,84vh)] flex-col">
        <div className="flex items-center gap-3 border-b border-line pl-5 pr-3">
          <Search className="h-5 w-5 flex-shrink-0 text-blue" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={options.length ? `${id}-${active}` : undefined}
            aria-label="Search services, demos and articles"
            placeholder="Search services, demos and articles"
            autoComplete="off"
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); move(1) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
              else if (e.key === 'Enter' && options[active]) { e.preventDefault(); go(options[active].to) }
            }}
            className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-[#5f678c] [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={onClose} aria-label="Close search" className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-tint hover:text-ink">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className="overflow-y-auto overscroll-contain p-3">
          {options.map((h, i) => (
            <div key={h.to + h.title} role="presentation">
              {(i === 0 || options[i - 1].group !== h.group) && <p role="presentation" className="px-3 pb-1 pt-3 text-sm font-semibold text-muted">{h.group}</p>}
              <div
                id={`${id}-${i}`}
                data-i={i}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => i !== active && setActive(i)}
                onClick={() => go(h.to)}
                className={cn('flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2', i === active && 'bg-tint')}
              >
                {h.image && <img src={assetUrl(h.image)} alt="" width={800} height={720} className="h-11 w-12 flex-shrink-0 object-contain" />}
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug"><Highlight text={h.title} words={words} /></span>
                  {h.detail && <span className="block truncate text-sm text-muted">{h.detail}</span>}
                </span>
              </div>
            </div>
          ))}
          {options.length === 0 && <p role="status" className="px-3 py-8 text-center text-muted">Nothing matches &ldquo;{q.trim()}&rdquo;. Try a shorter word, such as booking or invoice.</p>}
          {failed && <p role="status" className="px-3 py-3 text-sm text-muted">Articles could not load, so only services, demos and pages are searched.</p>}
        </div>
      </div>
    </dialog>
  )
}
