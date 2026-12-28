import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'

// First match wins, so the most specific words come first.
const TOPICS: [RegExp, string][] = [
  [/whatsapp|chat|review|followup|follow-up|comment/, 'social'],
  [/instagram|carousel|reel|content-market/, 'camera'],
  [/facebook|ads|landing|conversion|funnel|lead/, 'target'],
  [/booking|appointment|reservation|calendar/, 'calendar'],
  [/invoice|billing|payment|upi|gst|cost|pricing|budget/, 'billing'],
  [/inventory|order|stock|warehouse/, 'inventory'],
  [/crm|client|customer/, 'people'],
  [/analytics|kpi|report|console|audit/, 'crm'],
  [/dashboard|portal|database|excel|spreadsheet/, 'webapp'],
  [/mobile|app-|android|pwa|speed|progressive/, 'mobile'],
  [/ui-ux|design|redesign|ux/, 'design'],
  [/automat|workflow|integration|api|webhook/, 'automation'],
  [/saas|cloud|security|backup|hosting|tenant/, 'saas'],
  [/catalog|ecommerce|e-commerce|shop|store/, 'store'],
  [/seo|search|aeo|schema|google|local|growth|marketing|social/, 'marketing'],
  [/software|scoping|mvp|off-the-shelf/, 'custom'],
]
const TRADES: [RegExp, string][] = [
  [/clinic|dental|diagnostic|hospital|health|doctor/, 'clinic'],
  [/hotel|resort|travel|tour|wedding|event/, 'hotel'],
  [/restaurant|cafe|food/, 'restaurant'],
  [/coaching|school|education|lms|edtech|ngo/, 'learning'],
  [/salon|gym|wellness|fitness/, 'salon'],
  [/jewel|textile|apparel|furniture|d2c|retail/, 'store'],
  [/manufactur|wholesale|logistic|solar|construction|automobile/, 'inventory'],
  [/accounting|law-firm|consultant/, 'billing'],
]
const GROUNDS = ['bg-tint', 'bg-tint-violet', 'bg-tint-sky', 'bg-[#dfe6fd]', 'bg-navy', 'bg-gradient-to-br from-tint-sky to-tint-violet']
// Where the main object, the second object and the loose pixels sit. Percent of the cover.
const LAYOUTS = [
  { main: [27, 2, 56], side: [3, 47, 27], px: [80, 16] },
  { main: [6, 4, 54], side: [62, 42, 31], px: [68, 12] },
  { main: [40, 4, 54], side: [8, 40, 31], px: [22, 14] },
  { main: [22, 10, 66], side: [70, 3, 27], px: [8, 14] },
  { main: [10, -14, 78], side: [71, 48, 27], px: [84, 12] },
]
const PIXELS = [[0, 0, 5, '#2b97f3'], [6, 9, 3.4, '#124bd6'], [-5, 12, 2.6, '#5d14b8'], [8, -7, 2, '#2b97f3']] as const

function hash(s: string) {
  let h = 7
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

/** An article picture put together from our 3D objects. The same article always gets the same picture. */
export function BlogCover({ slug, className, eager }: { slug: string; className?: string; eager?: boolean }) {
  const h = hash(slug)
  const main = TOPICS.find(([re]) => re.test(slug))?.[1] ?? 'web'
  const trade = TRADES.find(([re]) => re.test(slug))?.[1]
  const side = trade && trade !== main ? trade : null
  const layout = LAYOUTS[h % LAYOUTS.length]
  const [mx, my, mw] = side ? layout.main : [17 + (h % 3) * 6, -6, 62]
  const pic = (name: string, [x, y, w]: number[]) => (
    <img src={assetUrl(`images/3d/${name}.webp`)} alt="" width={800} height={720} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute h-auto max-w-none" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%` }} />
  )
  return (
    <span aria-hidden="true" className={cn('relative block aspect-[1200/630] w-full overflow-hidden rounded-[22px]', GROUNDS[(h >>> 4) % GROUNDS.length], className)}>
      {PIXELS.map(([dx, dy, s, color], i) => (
        <span key={i} className="absolute rounded-[18%]" style={{ left: `${layout.px[0] + dx}%`, top: `${layout.px[1] + dy}%`, width: `${s}%`, aspectRatio: '1', background: color }} />
      ))}
      {pic(main, [mx, my, mw])}
      {side && pic(side, layout.side)}
    </span>
  )
}
