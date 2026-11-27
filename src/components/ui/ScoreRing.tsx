import type { ReactNode } from 'react'
import { useCountUp } from '../../hooks/useCountUp'
import { cx } from '../../lib/utils'

interface ScoreRingProps {
  value: number
  size?: number
  strokeWidth?: number
  color?: string
  trackColor?: string
  suffix?: string
  children?: ReactNode
  className?: string
  animate?: boolean
}

export function ScoreRing({
  value,
  size = 80,
  strokeWidth = 7,
  color = '#2563EB',
  trackColor = '#E2E8F0',
  suffix = '',
  children,
  className,
  animate = true,
}: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference
  const display = useCountUp(value, 900)
  const shown = animate ? display : value

  return (
    <div className={cx('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children ?? (
          <>
            <span className="text-xl font-semibold tracking-tight text-ink">{shown}</span>
            {suffix && <span className="text-[10px] font-medium text-slate-400">{suffix}</span>}
          </>
        )}
      </div>
    </div>
  )
}