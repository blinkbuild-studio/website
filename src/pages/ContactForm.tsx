import { useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Button } from '../components/ui'
import { site } from '../data/site'
import { formService, loadPlan, writeBrief } from '../data/planner'
import { getProjectBySlug } from '../data/projects'

const serviceOptions = [
  'Website Development',
  'Custom Software Development',
  'Web Applications',
  'Mobile Applications',
  'SaaS Development',
  'CRM / ERP',
  'Digital Marketing',
  'Social Media Marketing',
  'Other',
]

const budgetOptions = ['Under ₹25,000', '₹25,000 – ₹1,00,000', '₹1,00,000 – ₹5,00,000', '₹5,00,000+', 'Not sure yet']

type FormState = {
  name: string
  business: string
  email: string
  phone: string
  location: string
  service: string
  budget: string
  description: string
  consent: boolean
  // honeypot field — real users never fill this in; bots usually do
  website: string
}

const initialState: FormState = {
  name: '',
  business: '',
  email: '',
  phone: '',
  location: '',
  service: '',
  budget: '',
  description: '',
  consent: false,
  website: '',
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

/** Coming from the planner, the form starts with the brief already written. */
function fromPlan(): FormState {
  const plan = loadPlan()
  return { ...initialState, service: formService(plan), description: writeBrief(plan, plan.like ? getProjectBySlug(plan.like)?.name : undefined) }
}

export function ContactForm() {
  const planned = Boolean((useLocation().state as { fromPlan?: boolean } | null)?.fromPlan)
  const formRef = useRef<HTMLFormElement>(null)
  const [form, setForm] = useState<FormState>(() => (planned ? fromPlan() : initialState))
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [status, setStatus] = useState<Status>('idle')

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.name.trim()) next.name = 'Please enter your full name.'
    if (!form.email.trim()) next.email = 'Please enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Please enter a valid email address.'
    if (!form.phone.trim()) next.phone = 'Please enter a phone number.'
    if (!form.service) next.service = 'Please select the service you need.'
    if (!form.description.trim()) next.description = 'Please tell us a little about your project.'
    if (!form.consent) next.consent = 'Please confirm you agree to be contacted about your inquiry.'
    setErrors(next)
    const first = Object.keys(initialState).find((k) => next[k as keyof FormState])
    if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus()
    return !first
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (form.website) return // honeypot tripped — silently ignore
    if (!validate()) return

    setStatus('submitting')

    // GitHub Pages has no backend of its own, so submissions are relayed via
    // FormSubmit (https://formsubmit.co) straight to site.email — no account
    // or API key needed, just the destination address. The very first
    // submission triggers a one-time "confirm this inbox" email from
    // FormSubmit to that address; after that link is clicked, every
    // submission is delivered automatically.
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(site.email)}`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _subject: `New project inquiry: ${form.service || 'General'} — ${form.name}`,
          _template: 'table',
          _captcha: 'false',
          'Full Name': form.name,
          'Business Name': form.business || '—',
          'Email Address': form.email,
          'Phone Number': form.phone,
          'City / Country': form.location || '—',
          'Required Service': form.service,
          'Estimated Budget': form.budget || '—',
          'Project Description': form.description,
        }),
      })
      if (res.ok) {
        setStatus('success')
        setForm(initialState)
        window.scrollTo({ top: 0, behavior: 'instant' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div role="status" className="flex flex-col items-center self-start rounded-[32px] bg-light p-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-extrabold text-ink">Your message has been sent.</h2>
        <p className="mt-2 max-w-sm text-base text-muted">
          Thank you. We&rsquo;ll reply to the email address you gave us.
        </p>
        <Button className="mt-6" onClick={() => setStatus('idle')}>
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} aria-label="Contact form" className="-mx-5 space-y-6 bg-light px-5 py-8 sm:mx-0 sm:rounded-[32px] sm:p-10">
      {planned && (
        <p className="rounded-2xl bg-tint-violet px-5 py-4 text-[15px] leading-relaxed text-ink">
          <span className="font-bold">Your brief is in the message below.</span> Add your details, change anything you like, then send.
        </p>
      )}
      {/* Honeypot — hidden from real visitors, left blank by them; bots often fill every field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Leave this field blank</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update('website', e.target.value)} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="name" error={errors.name} required>
          <input id="name" autoComplete="name" aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? 'name-error' : undefined} className={inputClass} value={form.name} onChange={(e) => update('name', e.target.value)} />
        </Field>
        <Field label="Business name" htmlFor="business" error={errors.business}>
          <input id="business" autoComplete="organization" aria-invalid={errors.business ? true : undefined} aria-describedby={errors.business ? 'business-error' : undefined} className={inputClass} value={form.business} onChange={(e) => update('business', e.target.value)} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email} required>
          <input id="email" autoComplete="email" aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? 'email-error' : undefined} type="email" className={inputClass} value={form.email} onChange={(e) => update('email', e.target.value)} />
        </Field>
        <Field label="Phone number" htmlFor="phone" error={errors.phone} required>
          <input id="phone" autoComplete="tel" aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? 'phone-error' : undefined} type="tel" className={inputClass} value={form.phone} onChange={(e) => update('phone', e.target.value)} />
        </Field>
        <Field label="City or country" htmlFor="location" error={errors.location}>
          <input id="location" autoComplete="address-level2" aria-invalid={errors.location ? true : undefined} aria-describedby={errors.location ? 'location-error' : undefined} className={inputClass} value={form.location} onChange={(e) => update('location', e.target.value)} />
        </Field>
        <Field label="What do you need?" htmlFor="service" error={errors.service} required>
          <select id="service" aria-invalid={errors.service ? true : undefined} aria-describedby={errors.service ? 'service-error' : undefined} className={inputClass} value={form.service} onChange={(e) => update('service', e.target.value)}>
            <option value="">Select a service</option>
            {serviceOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Budget in mind" htmlFor="budget" error={errors.budget}>
        <select id="budget" aria-invalid={errors.budget ? true : undefined} aria-describedby={errors.budget ? 'budget-error' : undefined} className={inputClass} value={form.budget} onChange={(e) => update('budget', e.target.value)}>
          <option value="">Select a range</option>
          {budgetOptions.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </Field>

      <Field label="About the project" htmlFor="description" error={errors.description} required>
        <textarea
          id="description" aria-invalid={errors.description ? true : undefined} aria-describedby={errors.description ? 'description-error' : undefined}
          rows={planned ? 12 : 6}
          className={inputClass}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
        />
      </Field>

      <div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 leading-relaxed text-muted">
          <input
            id="consent"
            type="checkbox"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
            className="mt-0.5 h-5 w-5 flex-shrink-0 accent-[#124bd6]"
            checked={form.consent}
            onChange={(e) => update('consent', e.target.checked)}
          />
          <span>You may contact me about this message. My details are used only for that.</span>
        </label>
        {errors.consent && <p id="consent-error" role="alert" className="mt-2 text-sm font-semibold text-red-700">{errors.consent}</p>}
      </div>

      {status === 'error' && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          Your message was not sent. Please try again, or email us at {site.email}.
        </p>
      )}

      <Button type="submit" variant="primary" className="h-14 w-full !px-9 !text-base sm:w-auto">
        {status === 'submitting' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending
          </>
        ) : (
          'Send message'
        )}
      </Button>
    </form>
  )
}

const inputClass =
  'min-h-13 w-full rounded-2xl border border-[#8b95bb] bg-white px-4 py-3 text-base text-ink focus:border-blue focus:outline-2 focus:outline-blue aria-invalid:border-red-600'

function Field({
  label,
  htmlFor,
  error,
  required,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block font-bold text-ink">
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-2 text-sm font-semibold text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
