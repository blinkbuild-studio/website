import { useEffect, useRef, useState } from 'react'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'
import { getPart, type PartId } from '../data/planner'
import type { AnyObject } from '../three/objects'

type Shelf = { set(kinds: AnyObject[]): void; stop(): void }

/** The planner's shelf. Each chosen part lands on it in 3D; without 3D the same parts show as pictures. */
export function PlanShelf({ parts, className }: { parts: PartId[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const shelf = useRef<Shelf | null>(null)
  const [live, setLive] = useState(false)
  const kinds = parts.map((id) => getPart(id)!.object)
  const latest = useRef(kinds)
  latest.current = kinds
  const key = kinds.join()

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cancelled = false
    import('../three/objects')
      .then(({ mountShelf }) => {
        if (cancelled) return
        shelf.current = mountShelf(el)
        shelf.current?.set(latest.current)
        setLive(Boolean(shelf.current))
      })
      .catch(() => {})
    return () => {
      cancelled = true
      shelf.current?.stop()
      shelf.current = null
    }
  }, [])

  useEffect(() => {
    shelf.current?.set(latest.current)
  }, [key])

  return (
    <div className={cn('relative overflow-hidden bg-gradient-to-b from-tint to-tint-violet', className)}>
      <div ref={ref} aria-hidden="true" className="absolute inset-0">
        {!live && (
          <div className="flex h-full flex-wrap content-center items-center justify-center gap-1 p-4">
            {kinds.map((k) => (
              <img key={k} src={assetUrl(`images/3d/${k}.webp`)} alt="" width={800} height={720} className={cn('h-auto', kinds.length > 6 ? 'w-[22%]' : kinds.length > 2 ? 'w-[30%]' : 'w-[42%]')} />
            ))}
          </div>
        )}
      </div>
      {kinds.length === 0 && (
        <p className="absolute inset-x-6 bottom-6 text-center text-[15px] text-muted sm:bottom-10">What you choose will land here.</p>
      )}
    </div>
  )
}
