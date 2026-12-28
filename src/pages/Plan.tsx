import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Copy, Download, Mail, RotateCcw } from 'lucide-react'
import { Seo, organizationJsonLd, breadcrumbJsonLd } from '../seo/Seo'
import { Container, Button } from '../components/ui'
import { PlanShelf } from '../components/PlanShelf'
import { emptyPlan, getPart, loadPlan, parts, planIndustries, readyItems, savePlan, stages, timings, writeBrief, cleanPlan, type Plan } from '../data/planner'
import { demoPicture } from '../data/demoObjects'
import { getProjectBySlug } from '../data/projects'
import { site } from '../data/site'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'

const steps = ['Your business', 'What you need', 'Where you are now', 'Your brief']

/** A saved plan, plus anything passed in the link, such as ?for=clinic&need=booking&like=healthcare-website */
function startingPlan(params: URLSearchParams): Plan {
  const saved = loadPlan()
  const need = params.get('need')
  return cleanPlan({
    ...saved,
    industry: params.get('for') ?? saved.industry,
    parts: need ? [...saved.parts, ...need.split(',')] : saved.parts,
    like: params.get('like') ?? saved.like,
  })
}

function Choice({ type, name, checked, onChange, title, detail, image }: { type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; title: string; detail?: string; image?: string }) {
  return (
    <label className={cn('relative flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-violet', checked ? 'border-blue bg-[#f3f6ff]' : 'border-line hover:border-[#9db4ee]')}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      {image && <img src={assetUrl(image)} alt="" width={800} height={720} className="h-12 w-13 flex-shrink-0 object-contain" />}
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-snug text-ink">{title}</span>
        {detail && <span className="mt-0.5 block text-sm leading-snug text-muted">{detail}</span>}
      </span>
      <span aria-hidden="true" className={cn('flex h-6 w-6 flex-shrink-0 items-center justify-center border-2', type === 'radio' ? 'rounded-full' : 'rounded-lg', checked ? 'border-blue bg-blue text-white' : 'border-[#8b95bb]')}>
        {checked && <Check className="h-4 w-4" strokeWidth={3} />}
      </span>
    </label>
  )
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="mt-9 first:mt-0">
      <legend className="mb-4 text-lg font-bold text-ink">{legend}</legend>
      {children}
    </fieldset>
  )
}

export default function PlanPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [plan, setPlan] = useState<Plan>(() => startingPlan(params))
  const [step, setStep] = useState(() => (params.get('for') ? 1 : 0))
  const [said, setSaid] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  useEffect(() => savePlan(plan), [plan])
  useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step])

  const set = (change: Partial<Plan>) => setPlan((p) => ({ ...p, ...change }))
  const goTo = (n: number) => { moved.current = true; setSaid(''); setStep(n) }
  const industry = planIndustries.find((i) => i.id === plan.industry)
  const like = plan.like ? getProjectBySlug(plan.like) : undefined
  const brief = useMemo(() => writeBrief(plan, like?.name), [plan, like])
  const togglePart = (id: Plan['parts'][number]) => set({ parts: plan.parts.includes(id) ? plan.parts.filter((p) => p !== id) : [...plan.parts, id] })
  const usual = industry?.usual.filter((id) => !plan.parts.includes(id)) ?? []
  const demos = [...new Set([...(like ? [like.slug] : []), ...plan.parts.flatMap((id) => getPart(id)!.demos)])].map(getProjectBySlug).filter((p) => p !== undefined).slice(0, 3)
  const canSend = plan.parts.length > 0 || plan.note.trim() !== ''

  async function copy() {
    try {
      await navigator.clipboard.writeText(brief)
      setSaid('Brief copied.')
    } catch {
      setSaid('Your browser blocked copying. Select the text of the brief and copy it by hand.')
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([`Project brief\n\n${brief}\n`], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'project-brief.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setSaid('Brief saved to your downloads.')
  }

  return (
    <>
      <Seo
        title="Plan your project"
        description="Choose your business and what you need, and get a clear written brief for your website, app or software. No price guesses: a quote follows after we read it."
        path="/plan/"
        jsonLd={[organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Plan your project', path: '/plan/' }])]}
      />
      <Container className="grid gap-x-12 pb-20 lg:grid-cols-[1.05fr_1fr]">
        <div className="sticky top-18 z-20 -mx-5 bg-white px-5 pt-3 sm:-mx-8 sm:px-8 lg:top-22 lg:order-2 lg:mx-0 lg:h-fit lg:px-0 lg:pt-8">
          <PlanShelf parts={plan.parts} className="h-[172px] rounded-3xl sm:h-[240px] lg:h-[min(560px,calc(100vh-190px))] lg:rounded-[36px]" />
          <p aria-live="polite" className="hidden pt-4 text-[15px] text-muted lg:block">
            {plan.parts.length ? plan.parts.map((id) => getPart(id)!.label).join(', ') : 'Nothing chosen yet.'}
          </p>
        </div>

        <div className="pt-8 lg:pt-14">
          <h1 className="display text-[clamp(2.3rem,4.6vw,3.75rem)] text-ink">Plan your project</h1>
          <p className="mt-4 max-w-[34rem] text-lg leading-relaxed text-muted">Answer three short steps and leave with a written brief. We read it and reply with a quote.</p>

          <ol className="mt-8 flex gap-2" aria-label="Steps">
            {steps.map((s, i) => (
              <li key={s} className="flex-1">
                <button type="button" onClick={() => goTo(i)} aria-current={i === step ? 'step' : undefined} aria-label={`Step ${i + 1}: ${s}`} className="group block min-h-11 w-full text-left">
                  <span className={cn('block h-1.5 rounded-full transition-colors', i <= step ? 'bg-blue' : 'bg-line group-hover:bg-[#9db4ee]')} />
                  <span className={cn('mt-2 hidden text-sm font-semibold sm:block', i === step ? 'text-ink' : 'text-muted')}>{s}</span>
                </button>
              </li>
            ))}
          </ol>

          <h2 ref={heading} tabIndex={-1} className="mb-6 mt-6 text-2xl font-extrabold tracking-tight text-ink outline-none sm:text-3xl">
            {['What kind of business is it?', 'What should we build or run for you?', 'Where are you now?', 'Your brief is ready to send'][step]}
          </h2>

          {step === 0 && (
            <fieldset>
              <legend className="sr-only">Kind of business</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {planIndustries.map((i) => (
                  <Choice key={i.id} type="radio" name="industry" checked={plan.industry === i.id} onChange={() => set({ industry: i.id })} title={i.label} />
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <>
              {industry && usual.length > 0 && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-tint-violet px-5 py-4">
                  <p className="max-w-sm text-[15px] leading-snug text-ink">
                    <span className="font-bold">A sensible start for a {industry.label.toLowerCase()}:</span> {usual.map((id) => getPart(id)!.label.toLowerCase()).join(', ')}
                  </p>
                  <button type="button" onClick={() => set({ parts: [...plan.parts, ...usual] })} className="h-11 rounded-full bg-violet px-5 text-sm font-semibold text-white hover:bg-navy">
                    Add {usual.length === 1 ? 'it' : 'these'}
                  </button>
                </div>
              )}
              <fieldset>
                <legend className="sr-only">Parts of the project</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {parts.map((p) => (
                    <Choice key={p.id} type="checkbox" name="parts" checked={plan.parts.includes(p.id)} onChange={() => togglePart(p.id)} title={p.label} detail={p.detail} image={`images/3d/${p.object}.webp`} />
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <Group legend="Starting point">
                <div className="grid gap-3">
                  {stages.map((s) => (
                    <Choice key={s.id} type="radio" name="stage" checked={plan.stage === s.id} onChange={() => set({ stage: s.id })} title={s.label} detail={s.detail} />
                  ))}
                </div>
              </Group>
              <Group legend="What do you already have?">
                <div className="grid gap-3 sm:grid-cols-2">
                  {readyItems.map((r) => (
                    <Choice key={r} type="checkbox" name="ready" checked={plan.ready.includes(r)} onChange={() => set({ ready: plan.ready.includes(r) ? plan.ready.filter((x) => x !== r) : [...plan.ready, r] })} title={r} />
                  ))}
                </div>
              </Group>
              <Group legend="When would you like it?">
                <div className="grid gap-3">
                  {timings.map((t) => (
                    <Choice key={t} type="radio" name="timing" checked={plan.timing === t} onChange={() => set({ timing: t })} title={t} />
                  ))}
                </div>
              </Group>
            </>
          )}

          {step === 3 && (
            <>
              <label htmlFor="plan-note" className="mb-2 block font-bold text-ink">Anything else we should know? (optional)</label>
              <textarea id="plan-note" rows={3} maxLength={1500} value={plan.note} onChange={(e) => set({ note: e.target.value })} className="w-full rounded-2xl border border-[#8b95bb] bg-white px-4 py-3 text-base text-ink focus:border-blue focus:outline-2 focus:outline-blue" />
              <div className="mt-6 rounded-3xl bg-light p-6 sm:p-8">
                {canSend ? (
                  <p data-brief className="whitespace-pre-line text-base leading-relaxed text-ink">{brief}</p>
                ) : (
                  <p className="text-muted">
                    The brief is empty so far. <button type="button" onClick={() => goTo(1)} className="font-semibold text-blue underline underline-offset-4">Choose what you need</button> or write a note above.
                  </p>
                )}
              </div>
              {canSend && (
                <>
                  <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-3">
                    <Button className="h-13 !px-7 !text-base" onClick={() => navigate('/contact/', { state: { fromPlan: true } })}>
                      Continue to the contact form <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    {([['Copy', Copy, copy], ['Download', Download, download]] as const).map(([label, Icon, act]) => (
                      <button key={label} type="button" onClick={act} className="inline-flex h-12 items-center gap-2 rounded-full px-4 font-semibold text-ink hover:bg-tint">
                        <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                      </button>
                    ))}
                    <a href={`mailto:${site.email}?subject=${encodeURIComponent('Project brief')}&body=${encodeURIComponent(brief)}`} className="inline-flex h-12 items-center gap-2 rounded-full px-4 font-semibold text-ink hover:bg-tint">
                      <Mail className="h-4 w-4" aria-hidden="true" /> Open in email
                    </a>
                  </div>
                  <p role="status" className="mt-3 min-h-6 text-[15px] font-semibold text-blue">{said}</p>
                  <p className="text-[15px] text-muted">Nothing is sent until you press send on the form. The brief is kept in this browser only.</p>
                </>
              )}
              {demos.length > 0 && (
                <div className="mt-10">
                  <h3 className="text-lg font-bold text-ink">Demos close to your plan</h3>
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {demos.map((p) => (
                      <li key={p.slug}>
                        <Link to={`/portfolio/${p.slug}/`} className="group flex items-center gap-4 py-3">
                          <img src={assetUrl(demoPicture(p))} alt="" width={800} height={720} loading="lazy" className="h-14 w-16 rounded-lg object-contain" />
                          <span className="min-w-0 flex-1"><span className="block font-bold text-ink group-hover:text-blue">{p.name}</span><span className="block text-sm text-muted">{p.shortDescription}</span></span>
                          <ArrowRight className="h-5 w-5 text-blue" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          <div className="mt-9 flex flex-wrap items-center gap-3">
            {step < 3 && (
              <Button className="h-13 !px-7 !text-base" onClick={() => goTo(step + 1)}>
                {step === 2 ? 'See your brief' : 'Next'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)} className="inline-flex h-12 items-center gap-2 rounded-full px-4 font-semibold text-ink hover:bg-tint">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
            )}
            {(plan.industry || plan.parts.length > 0) && (
              <button type="button" onClick={() => { setPlan(emptyPlan); goTo(0) }} className="inline-flex h-12 items-center gap-2 rounded-full px-4 font-semibold text-muted hover:bg-tint hover:text-ink">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start again
              </button>
            )}
          </div>
          {step === 0 && (
            <p className="mt-8 text-[15px] text-muted">
              Rather just write to us? <Link to="/contact/" className="font-semibold text-blue underline underline-offset-4">Go to the contact form</Link>.
            </p>
          )}
        </div>
      </Container>
    </>
  )
}
