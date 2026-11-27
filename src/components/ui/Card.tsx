import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../../lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  children: ReactNode
}

export function Card({ hover = false, className, children, ...props }: CardProps) {
  return (
    <div
      className={cx(
        'rounded-2xl border border-line bg-white shadow-card',
        hover && 'transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface SectionHeadingProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export function SectionHeading({ title, description, icon, action, className }: SectionHeadingProps) {
  return (
    <div className={cx('flex items-start justify-between gap-4', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-slate-50 text-slate-500">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold tracking-tight text-ink">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}