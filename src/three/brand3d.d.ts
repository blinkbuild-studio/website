export type BrandObject = 'logo' | 'restaurant' | 'store' | 'clinic' | 'learning' | 'crm' | 'hotel' | 'salon' | 'billing' | 'inventory'
export const kinds: BrandObject[]
export function mount(el: HTMLElement, kind?: BrandObject, options?: { onReady?: () => void; still?: boolean }): (() => void) | null
