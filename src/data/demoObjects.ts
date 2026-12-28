import type { AnyObject } from '../three/objects'
import type { Project } from './projects'

// Which 3D object stands for each demo. The real estate demo uses its own 3D building picture instead.
// A demo that is not listed here shows its screenshot, so a new demo works before it has an object.
export const demoObjects: Record<string, AnyObject> = {
  'restaurant-website': 'restaurant',
  'ecommerce-store': 'store',
  'healthcare-website': 'clinic',
  'learning-platform': 'learning',
  'crm-saas': 'crm',
  'hotel-resort-website': 'hotel',
  'salon-booking-platform': 'salon',
  'invoice-billing-saas': 'billing',
  'inventory-order-portal': 'inventory',
}

export function demoPicture(project: Project): string {
  const object = demoObjects[project.slug]
  if (object) return `images/3d/${object}.webp`
  return project.slug === 'real-estate-platform' ? 'images/3d/real-estate.webp' : project.image
}
