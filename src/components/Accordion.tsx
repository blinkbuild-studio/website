import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../lib/cn'

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const id = useId()

  return (
    <div className="border-t border-line">
      {items.map((item, i) => {
        const isOpen = openIndex === i
        return (
          <div key={item.q} className="border-b border-line">
            <h3>
              <button
                id={`${id}-b${i}`}
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-p${i}`}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="flex min-h-14 w-full items-center justify-between gap-6 py-5 text-left text-lg font-bold leading-snug tracking-tight text-ink transition-colors hover:text-blue"
              >
                <span>{item.q}</span>
                <ChevronDown aria-hidden="true" className={cn('h-5 w-5 flex-shrink-0 text-blue transition-transform duration-200', isOpen && 'rotate-180')} />
              </button>
            </h3>
            <div id={`${id}-p${i}`} role="region" aria-labelledby={`${id}-b${i}`} hidden={!isOpen} className="max-w-[65ch] pb-6 text-[17px] leading-relaxed text-muted">
              {item.a}
            </div>
          </div>
        )
      })}
    </div>
  )
}
