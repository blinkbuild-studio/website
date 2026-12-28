import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

/**
 * Adapted from Kokonut UI's "Slide Text Button" (kokonutui.com), in plain CSS.
 * On hover the label slides up while `hoverText` follows from below. With
 * reduced motion the global rule in index.css makes the change instant.
 */
type SlideTextButtonProps = {
  hoverText: string
  children: ReactNode
  onClick?: () => void
  href?: string
  className?: string
  type?: 'button' | 'submit'
}

export function SlideTextButton({ hoverText, children, onClick, href, className, type = 'button' }: SlideTextButtonProps) {
  const content = (
    <span className="relative block overflow-hidden">
      <span className="flex items-center justify-center gap-2 transition-transform duration-250 ease-out group-hover:-translate-y-full">{children}</span>
      <span aria-hidden="true" className="absolute inset-0 flex translate-y-full items-center justify-center gap-2 transition-transform duration-250 ease-out group-hover:translate-y-0">{hoverText}</span>
    </span>
  )
  const classes = cn('group relative inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition-colors duration-200', className)

  // Internal routes go through the router so the /website/ base path is included.
  if (href?.startsWith('/')) return <Link to={href} onClick={onClick} className={classes} data-slide-text-button="true">{content}</Link>
  if (href) return <a href={href} onClick={onClick} className={classes} data-slide-text-button="true">{content}</a>
  return <button type={type} onClick={onClick} className={classes} data-slide-text-button="true">{content}</button>
}
