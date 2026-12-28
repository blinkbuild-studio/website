import { useEffect, useRef, useState } from 'react'
import type { AnyObject } from './objects'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'

/**
 * A live 3D brand object. The still picture shows at once, and the 3D version
 * replaces it when ready. Without WebGL, or with reduced motion, the picture stays.
 */
export function Brand3D({ kind, className }: { kind: AnyObject; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const el = ref.current
    setLive(false)
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cleanup: (() => void) | null = null
    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const { mount } = await import('./objects')
        if (!cancelled) cleanup = mount(el, kind, { onReady: () => setLive(true) })
      } catch {
        // The 3D code could not load. The picture is already there.
      }
    }, 250)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      cleanup?.()
    }
  }, [kind])

  return (
    <div ref={ref} aria-hidden="true" className={cn('relative', className)}>
      <img
        src={assetUrl(`images/3d/${kind}.webp`)}
        alt=""
        width={800}
        height={720}
        className={cn('absolute inset-0 h-full w-full object-contain', live && 'invisible')}
      />
    </div>
  )
}
