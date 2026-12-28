import { parts } from './planner'
import { getProjectBySlug, type Project } from './projects'

/** The demos that show a service working, found through the planner's parts. */
export function demosForService(slug: string): Project[] {
  const extra: Record<string, string[]> = {
    'saas-development': ['invoice-billing-saas', 'crm-saas'],
    'ui-ux-design': ['restaurant-website', 'hotel-resort-website'],
    'business-automation': ['inventory-order-portal', 'invoice-billing-saas'],
    'mobile-application-development': ['learning-platform'],
  }
  const slugs = parts.filter((p) => p.service === slug).flatMap((p) => p.demos)
  return [...new Set([...slugs, ...(extra[slug] ?? [])])].map(getProjectBySlug).filter((p): p is Project => Boolean(p))
}

export const partsForService = (slug: string) => parts.filter((p) => p.service === slug).map((p) => p.id)
