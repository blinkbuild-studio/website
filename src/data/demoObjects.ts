import type { BrandObject } from '../three/brand3d'

// Which 3D object stands for each demo. The real estate demo uses its own 3D building picture instead.
export const demoObjects: Record<string, BrandObject> = {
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
