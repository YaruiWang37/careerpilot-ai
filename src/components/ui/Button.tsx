import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cx } from '../../lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'soft' | 'dangerSoft'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'bg-accent-600 text-white shadow-sm shadow-accent-600/20 hover:bg-accent-700 active:bg-accent-700 disabled:bg-accent-300',
  secondary:
    'border border-line bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-ink',
  ghost: 'text-slate-500 hover:bg-slate-100 hover:text-ink',
  dark: 'bg-ink text-white hover:bg-slate-800 shadow-sm',
  soft: 'border border-accent-100 bg-accent-50 text-accent-700 hover:bg-accent-100',
  dangerSoft: 'border border-red-100 bg-red-50 text-red-600 hover:bg-red-100',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-2.5 text-xs',
  md: 'h-[38px] gap-2 rounded-xl px-3.5 text-[13px]',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cx(
        'inline-flex select-none items-center justify-center font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : icon}
      {children}
    </button>
  )
}