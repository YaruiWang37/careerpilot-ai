import { cx } from '../../lib/utils'

const toneMap = {
  blue: 'bg-accent-600',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  violet: 'bg-violet-500',
  slate: 'bg-slate-500',
  dark: 'bg-ink',
}

interface ProgressBarProps {
  value: number
  tone?: keyof typeof toneMap
  className?: string
  trackClassName?: string
}

export function ProgressBar({ value, tone = 'blue', className, trackClassName }: ProgressBarProps) {
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-slate-100', trackClassName, className)}>
      <div
        className={cx('h-full rounded-full transition-all duration-700 ease-out', toneMap[tone])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}