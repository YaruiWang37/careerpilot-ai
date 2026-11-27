import type { ReactNode } from 'react'

interface DonutSegment {
  label: string
  pct: number
  color: string
}

interface DonutChartProps {
  segments: DonutSegment[]
  size?: number
  thickness?: number
  center?: ReactNode
}

export function DonutChart({ segments, size = 148, thickness = 14, center }: DonutChartProps) {
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  let accumulated = 0

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#F1F5F9" strokeWidth={thickness} />
        {segments.map((segment) => {
          const dash = (segment.pct / 100) * circumference
          const offset = (accumulated / 100) * circumference
          accumulated += segment.pct
          return (
            <circle
              key={segment.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={thickness}
              strokeLinecap="butt"
              strokeDasharray={`${Math.max(0, dash - 3)} ${circumference}`}
              strokeDashoffset={-offset}
              className="transition-all duration-700"
            />
          )
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>
    </div>
  )
}