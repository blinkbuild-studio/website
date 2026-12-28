/** Small instant search: every word must match somewhere, and title matches count the most. */
export const tokens = (q: string) => q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)

export function score(words: string[], fields: [text: string, weight: number][]): number {
  let total = 0
  for (const w of words) {
    let best = 0
    for (const [text, weight] of fields) {
      const t = text.toLowerCase()
      const at = t.indexOf(w)
      if (at < 0) continue
      const wordStart = at === 0 || !/[\p{L}\p{N}]/u.test(t[at - 1])
      best = Math.max(best, weight * (wordStart ? 1 : 0.45))
    }
    if (!best) return 0
    total += best
  }
  return total
}

/** Splits text into matching and plain pieces, for highlighting. */
export function mark(text: string, words: string[]): { text: string; hit: boolean }[] {
  if (!words.length) return [{ text, hit: false }]
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'giu')
  return text.split(re).filter(Boolean).map((t) => ({ text: t, hit: words.includes(t.toLowerCase()) }))
}
