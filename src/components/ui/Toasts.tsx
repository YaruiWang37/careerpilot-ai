import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cx } from '../../lib/utils'

const iconMap = {
  green: CheckCircle2,
  blue: Info,
  amber: AlertTriangle,
  orange: AlertTriangle,
  red: AlertTriangle,
  slate: Info,
  violet: Info,
  dark: Info,
}

const iconColor = {
  green: 'text-emerald-500',
  blue: 'text-accent-600',
  amber: 'text-amber-500',
  orange: 'text-orange-500',
  red: 'text-red-500',
  slate: 'text-slate-500',
  violet: 'text-violet-500',
  dark: 'text-ink',
}

export function Toasts() {
  const { toasts } = useApp()

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = iconMap[toast.tone]
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex animate-fade-up items-start gap-2.5 rounded-xl border border-line bg-white/95 px-3.5 py-3 shadow-pop backdrop-blur"
          >
            <Icon size={16} className={cx('mt-0.5 shrink-0', iconColor[toast.tone])} />
            <p className="text-[13px] leading-5 text-slate-700">{toast.message}</p>
          </div>
        )
      })}
    </div>
  )
}