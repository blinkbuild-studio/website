import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../lib/cn'
import { SlideTextButton } from './kokonut/SlideTextButton'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>
}

export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  if (dark) {
    return (
      <p className="mb-3 text-base font-semibold text-[var(--color-cyan-dark)]">
        {children}
      </p>
    )
  }
  return (
    <p className="mb-3 text-base font-semibold text-[var(--color-cyan)]">
      {children}
    </p>
  )
}

type ButtonProps = {
  children: ReactNode
  href?: string
  to?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit'
  dark?: boolean
  hoverText?: string
}

const buttonStyles = {
  primary: 'bg-[var(--color-blue)] text-white hover:bg-[var(--color-cyan)]',
  secondary: 'border border-[#b9c5ec] bg-white text-[var(--color-ink)] hover:border-[var(--color-blue)] hover:text-[var(--color-blue)]',
  ghost: 'text-slate-700 hover:text-[var(--color-blue)]',
}

const buttonStylesDark = buttonStyles

export function Button({
  children,
  href,
  to,
  variant = 'primary',
  className = '',
  onClick,
  type = 'button',
  dark = false,
  hoverText,
}: ButtonProps) {
  if (dark) {
    if (variant === 'primary') {
      return (
        <SlideTextButton
          hoverText={hoverText ?? (typeof children === 'string' ? children : 'Learn more')}
          onClick={onClick}
          href={href ?? to}
          type={type}
          className={cn(buttonStylesDark.primary, className)}
        >
          {children}
        </SlideTextButton>
      )
    }

    const darkClasses = cn(
      'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200',
      buttonStylesDark[variant],
      className
    )
    if (to) {
      return (
        <Link to={to} className={darkClasses}>
          {children}
        </Link>
      )
    }
    if (href) {
      const isExternal = href.startsWith('http')
      return (
        <a href={href} className={darkClasses} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noopener noreferrer' : undefined}>
          {children}
        </a>
      )
    }
    return (
      <button type={type} onClick={onClick} className={darkClasses}>
        {children}
      </button>
    )
  }

  const classes = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200 ${buttonStyles[variant]} ${className}`
  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }
  if (href) {
    const isExternal = href.startsWith('http')
    return (
      <a href={href} className={classes} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noopener noreferrer' : undefined}>
        {children}
      </a>
    )
  }
  return (
    <button type={type} onClick={onClick} className={classes}>
      {children}
    </button>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  dark = false,
  as: Tag = 'h2',
}: {
  eyebrow?: string
  title: string
  description?: string
  /** Use h1 when this heading names the page. */
  as?: 'h1' | 'h2'
  align?: 'left' | 'center'
  dark?: boolean
}) {
  if (dark) {
    return (
      <div className={`${align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'} mb-12`}>
        {eyebrow && <Eyebrow dark>{eyebrow}</Eyebrow>}
        <Tag className="text-3xl sm:text-[2.75rem] sm:leading-[1.1] font-extrabold tracking-[-0.03em] text-[var(--color-ink-dark)]">{title}</Tag>
        {description && (
          <p className="mt-4 text-base sm:text-lg text-[var(--color-muted-dark)]">{description}</p>
        )}
      </div>
    )
  }
  return (
    <div className={`${align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'} mb-12`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Tag className="text-3xl sm:text-[2.75rem] sm:leading-[1.1] font-extrabold tracking-[-0.03em] text-slate-900">{title}</Tag>
      {description && (
        <p className="mt-4 text-base sm:text-lg text-[var(--color-muted)]">{description}</p>
      )}
    </div>
  )
}

export function Card({ children, className = '', dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  if (dark) {
    return (
      <div
        className={`rounded-2xl border border-[var(--color-border-dark)] bg-[var(--color-card-dark)] p-6 transition-transform duration-300 hover:-translate-y-1 ${className}`}
      >
        {children}
      </div>
    )
  }
  return (
    <div className={`glass-border rounded-2xl bg-[var(--color-card)] p-6 transition-transform duration-300 hover:-translate-y-1 ${className}`}>
      {children}
    </div>
  )
}

export function Badge({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  if (dark) {
    return (
      <span className="inline-flex items-center rounded-full border border-[var(--color-border-dark)] bg-[var(--color-bg-secondary-dark)] px-3 py-1 text-xs font-semibold text-[var(--color-cyan-dark)]">
        {children}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
      {children}
    </span>
  )
}
