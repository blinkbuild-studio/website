import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Monitor, Play, Smartphone, Square } from 'lucide-react'
import type { Project } from '../data/projects'
import { assetUrl } from '../utils/assetUrl'
import { cn } from '../lib/cn'

const SIZES = { desktop: { w: 1280, h: 800 }, phone: { w: 390, h: 844 } } as const
type Device = keyof typeof SIZES

/**
 * A demo inside a computer or a phone. It starts as a picture, so the page stays light.
 * "Run it here" swaps the picture for the real site, which can then be used in place.
 */
export function DeviceFrame({ project, className }: { project: Project; className?: string }) {
  const [device, setDevice] = useState<Device>(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 'phone' : 'desktop'))
  const [live, setLive] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [width, setWidth] = useState(0)
  const screen = useRef<HTMLDivElement>(null)
  const size = SIZES[device]

  useEffect(() => {
    setLive(false)
    setLoaded(false)
  }, [project.slug])

  useEffect(() => {
    const el = screen.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const change = (d: Device) => {
    setDevice(d)
    setLoaded(false)
  }

  return (
    <div className={className}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Screen size" className="inline-flex rounded-full bg-white p-1 ring-1 ring-line">
          {([['desktop', 'Computer', Monitor], ['phone', 'Phone', Smartphone]] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={device === id}
              onClick={() => change(id)}
              className={cn('inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors', device === id ? 'bg-navy text-white' : 'text-muted hover:text-ink')}
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {live && (
            <button type="button" onClick={() => { setLive(false); setLoaded(false) }} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted hover:text-ink">
              <Square className="h-3.5 w-3.5" aria-hidden="true" /> Stop
            </button>
          )}
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-blue hover:text-violet">
            Open full size <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div
        className={cn(
          'mx-auto overflow-hidden bg-navy shadow-[0_40px_80px_-40px_rgba(11,18,64,0.55)]',
          device === 'desktop' ? 'rounded-[20px] p-2 sm:p-2.5' : 'max-w-[320px] rounded-[42px] p-2.5',
        )}
      >
        <div
          ref={screen}
          className={cn('relative overflow-hidden bg-white', device === 'desktop' ? 'rounded-xl' : 'rounded-[34px]')}
          style={{ aspectRatio: `${size.w} / ${size.h}` }}
        >
          <img
            src={assetUrl(device === 'desktop' ? project.image : project.mobileImage)}
            alt={`${project.name} on a ${device === 'desktop' ? 'computer' : 'phone'}`}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          {live && width > 0 && (
            <iframe
              key={`${project.slug}-${device}`}
              src={project.liveUrl}
              title={`${project.name}, live demo`}
              onLoad={() => setLoaded(true)}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads"
              className={cn('absolute left-0 top-0 origin-top-left border-0 bg-white transition-opacity duration-300', loaded ? 'opacity-100' : 'opacity-0')}
              style={{ width: size.w, height: size.h, transform: `scale(${width / size.w})` }}
            />
          )}
          {!live && (
            <button type="button" onClick={() => setLive(true)} className="group absolute inset-0 flex items-end justify-center bg-gradient-to-t from-navy/55 via-navy/5 to-transparent pb-[8%]" aria-label={`Run the ${project.name} demo here`}>
              <span className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[15px] font-bold text-navy shadow-lg transition-transform duration-300 group-hover:-translate-y-1">
                <Play className="h-4 w-4 fill-current" aria-hidden="true" /> Run it here
              </span>
            </button>
          )}
          {live && !loaded && <p role="status" className="absolute inset-x-0 bottom-5 mx-auto w-fit rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white">Starting the demo</p>}
        </div>
      </div>
    </div>
  )
}
