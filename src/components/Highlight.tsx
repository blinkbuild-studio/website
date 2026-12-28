import { mark } from '../lib/search'

export function Highlight({ text, words }: { text: string; words: string[] }) {
  return (
    <>
      {mark(text, words).map((p, i) => (p.hit ? <mark key={i} className="rounded-[3px] bg-[#d6dcfd] text-inherit">{p.text}</mark> : p.text))}
    </>
  )
}
