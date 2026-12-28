import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.path} className={last ? 'flex min-w-0 items-center gap-1.5' : 'flex flex-shrink-0 items-center gap-1.5'}>
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />}
              {last ? <span aria-current="page" className="truncate">{item.name}</span> : <Link to={item.path} className="py-2 underline-offset-4 hover:text-blue hover:underline">{item.name}</Link>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
