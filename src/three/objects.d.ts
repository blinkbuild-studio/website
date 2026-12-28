import type { BrandObject } from './brand3d'

export type ServiceObject =
  | 'web' | 'webapp' | 'mobile' | 'custom' | 'saas' | 'people' | 'automation' | 'design'
  | 'marketing' | 'social' | 'camera' | 'target' | 'calendar'
export type AnyObject = BrandObject | ServiceObject

export function mount(el: HTMLElement, kind?: AnyObject, options?: { onReady?: () => void; still?: boolean }): (() => void) | null
export function mountShelf(el: HTMLElement, options?: { onReady?: () => void }): { set(kinds: AnyObject[]): void; stop(): void } | null
