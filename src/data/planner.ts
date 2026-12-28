import type { AnyObject } from '../three/objects'

export type IndustryId =
  | 'retail' | 'restaurant' | 'hotel' | 'salon' | 'clinic' | 'education' | 'realestate' | 'wholesale' | 'services' | 'startup' | 'other'
export type PartId =
  | 'website' | 'store' | 'booking' | 'crm' | 'billing' | 'stock' | 'courses' | 'app' | 'software' | 'automation' | 'design' | 'marketing' | 'social'

export type Part = {
  id: PartId
  label: string
  detail: string
  object: AnyObject
  /** The service page that explains this part. */
  service: string
  /** Demos that show this part working. */
  demos: string[]
}

/** What a visitor can put on the shelf. Order is the order on screen. */
export const parts: Part[] = [
  { id: 'website', label: 'Business website', detail: 'Pages that explain what you do and bring enquiries', object: 'web', service: 'website-development', demos: ['restaurant-website', 'healthcare-website', 'hotel-resort-website'] },
  { id: 'store', label: 'Online store', detail: 'Products, cart and checkout', object: 'store', service: 'website-development', demos: ['ecommerce-store'] },
  { id: 'booking', label: 'Bookings', detail: 'Tables, rooms, appointments or classes', object: 'calendar', service: 'web-application-development', demos: ['salon-booking-platform', 'hotel-resort-website', 'healthcare-website'] },
  { id: 'crm', label: 'Leads and customers', detail: 'One list of every enquiry and what happens next', object: 'people', service: 'crm-erp-solutions', demos: ['crm-saas'] },
  { id: 'billing', label: 'Invoices and GST', detail: 'Create, print and track invoices', object: 'billing', service: 'crm-erp-solutions', demos: ['invoice-billing-saas'] },
  { id: 'stock', label: 'Stock and orders', detail: 'Know what is in stock and what has to go out', object: 'inventory', service: 'crm-erp-solutions', demos: ['inventory-order-portal'] },
  { id: 'courses', label: 'Online courses', detail: 'Lessons, students and progress', object: 'learning', service: 'web-application-development', demos: ['learning-platform'] },
  { id: 'app', label: 'Mobile app', detail: 'An app for customers or staff', object: 'mobile', service: 'mobile-application-development', demos: [] },
  { id: 'software', label: 'Custom software', detail: 'A tool made for the way your team works', object: 'custom', service: 'custom-software-development', demos: ['inventory-order-portal', 'crm-saas'] },
  { id: 'automation', label: 'Automation', detail: 'Reminders, reports and data entry done for you', object: 'automation', service: 'business-automation', demos: [] },
  { id: 'design', label: 'New design', detail: 'Screens redesigned to be easier to use', object: 'design', service: 'ui-ux-design', demos: [] },
  { id: 'marketing', label: 'Digital marketing', detail: 'A plan to be found and chosen online', object: 'marketing', service: 'digital-marketing', demos: [] },
  { id: 'social', label: 'Social media', detail: 'Instagram and Facebook planned and posted', object: 'social', service: 'social-media-marketing', demos: [] },
]

export const planIndustries: { id: IndustryId; label: string; usual: PartId[] }[] = [
  { id: 'retail', label: 'Shop or online brand', usual: ['store', 'stock', 'social'] },
  { id: 'restaurant', label: 'Restaurant or cafe', usual: ['website', 'booking', 'social'] },
  { id: 'hotel', label: 'Hotel or homestay', usual: ['website', 'booking', 'marketing'] },
  { id: 'salon', label: 'Salon, spa or gym', usual: ['website', 'booking', 'social'] },
  { id: 'clinic', label: 'Clinic or doctor', usual: ['website', 'booking'] },
  { id: 'education', label: 'School or coaching', usual: ['website', 'courses', 'crm'] },
  { id: 'realestate', label: 'Real estate', usual: ['website', 'crm', 'marketing'] },
  { id: 'wholesale', label: 'Factory or wholesale', usual: ['stock', 'billing', 'automation'] },
  { id: 'services', label: 'Professional services', usual: ['website', 'crm', 'billing'] },
  { id: 'startup', label: 'Startup', usual: ['software', 'app', 'design'] },
  { id: 'other', label: 'Something else', usual: ['website'] },
]

export const stages = [
  { id: 'new', label: 'Starting fresh', detail: 'No website or software yet' },
  { id: 'replace', label: 'Replacing something old', detail: 'It exists, but it is dated or slow' },
  { id: 'extend', label: 'Adding to what works', detail: 'Keep it, and connect something new' },
] as const

export const readyItems = ['Logo', 'Photos', 'Text for the pages', 'Domain name', 'Product or price list', 'Examples I like']

export const timings = ['As soon as possible', 'Within 3 months', 'Later, I am exploring'] as const

export type Plan = {
  industry: IndustryId | ''
  parts: PartId[]
  stage: (typeof stages)[number]['id'] | ''
  ready: string[]
  timing: (typeof timings)[number] | ''
  /** Slug of a demo the visitor wants something like. */
  like: string
  note: string
}

export const emptyPlan: Plan = { industry: '', parts: [], stage: '', ready: [], timing: '', like: '', note: '' }

export const getPart = (id: string) => parts.find((p) => p.id === id)

/** Keeps only values this version of the site knows, so an old or hand-made plan cannot break the page. */
export function cleanPlan(input: unknown): Plan {
  if (!input || typeof input !== 'object') return emptyPlan
  const p = input as Record<string, unknown>
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  return {
    industry: planIndustries.find((i) => i.id === p.industry)?.id ?? '',
    parts: parts.filter((x) => list(p.parts).includes(x.id)).map((x) => x.id),
    stage: stages.find((s) => s.id === p.stage)?.id ?? '',
    ready: readyItems.filter((r) => list(p.ready).includes(r)),
    timing: timings.find((t) => t === p.timing) ?? '',
    like: typeof p.like === 'string' && /^[a-z0-9-]{1,60}$/.test(p.like) ? p.like : '',
    note: typeof p.note === 'string' ? p.note.slice(0, 1500) : '',
  }
}

/** The brief, in plain words. It never contains a price: a quote follows after we read it. */
export function writeBrief(plan: Plan, likeName?: string): string {
  const lines: string[] = []
  const industry = planIndustries.find((i) => i.id === plan.industry)
  if (industry) lines.push(`Business: ${industry.label}`)
  if (plan.parts.length) lines.push('Needs:', ...plan.parts.map((id) => { const p = getPart(id)!; return `- ${p.label} (${p.detail.charAt(0).toLowerCase()}${p.detail.slice(1)})` }))
  const stage = stages.find((s) => s.id === plan.stage)
  if (stage) lines.push(`Starting point: ${stage.label}. ${stage.detail}.`)
  if (plan.ready.length) lines.push(`Already have: ${plan.ready.join(', ').toLowerCase()}`)
  if (plan.timing) lines.push(`Timing: ${plan.timing}`)
  if (likeName) lines.push(`Similar to: the ${likeName} demo`)
  if (plan.note.trim()) lines.push('', plan.note.trim())
  return lines.join('\n')
}

/** The option in the contact form that fits the plan best. */
export function formService(plan: Plan): string {
  const map: Record<PartId, string> = {
    website: 'Website Development', store: 'Website Development', booking: 'Web Applications', crm: 'CRM / ERP', billing: 'CRM / ERP', stock: 'CRM / ERP',
    courses: 'Web Applications', app: 'Mobile Applications', software: 'Custom Software Development', automation: 'Custom Software Development', design: 'Other',
    marketing: 'Digital Marketing', social: 'Social Media Marketing',
  }
  return plan.parts.length ? map[plan.parts[0]] : ''
}

const KEY = 'blinkbuild-plan'
export function loadPlan(): Plan {
  try { return cleanPlan(JSON.parse(localStorage.getItem(KEY) ?? 'null')) } catch { return emptyPlan }
}
export function savePlan(plan: Plan) {
  try { localStorage.setItem(KEY, JSON.stringify(plan)) } catch { /* private mode: the plan still works until the tab closes */ }
}
