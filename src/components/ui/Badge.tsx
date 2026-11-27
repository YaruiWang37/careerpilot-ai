import type { ReactNode } from 'react'
import type { Tone } from '../../types'
import { cx } from '../../lib/utils'

const tones: Record<Tone, string> = {
  blue: 'border-accent-200 bg-accent-50 text-accent-700',
  green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  orange: 'border-orange-200 bg-orange-50 text-orange-700',
  red: 'border-red-200 bg-red-50 text-red-600',
  slate: 'border-line bg-slate-50 text-slate-600',
  violet: 'border-violet-200 bg-violet-50 text-violet-700',
  dark: 'border-white/10 bg-white/10 text-white',
}

interface BadgeProps {
  tone?: Tone
  children: ReactNode
  dot?: boolean
  className?: string
}

export function Badge({ tone = 'slate', children, dot = false, className }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5',
        tones[tone],
        className,
      )}
    >
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full bg-current opacity-70')} />}
      {children}
    </span>
  )
}