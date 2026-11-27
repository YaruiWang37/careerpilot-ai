import type { AuditDimension } from '../../types'
import { cx } from '../../lib/utils'

interface RadarChartProps {
  data: AuditDimension[]
  className?: string
}

const SIZE = 360
const HEIGHT = 292
const CENTER_X = 180
const CENTER_Y = 142
const RADIUS = 88

function pointAt(index: number, total: number, ratio: number) {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / total
  return {
    x: CENTER_X + Math.cos(angle) * RADIUS * ratio,
    y: CENTER_Y + Math.sin(angle) * RADIUS * ratio,
  }
}

function polygonPoints(values: number[], total: number) {
  return values
    .map((value, index) => {
      const { x, y } = pointAt(index, total, value / 100)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function RadarChart({ data, className }: RadarChartProps) {
  const total = data.length
  const valuePoints = polygonPoints(
    data.map((item) => item.value),
    total,
  )
  const benchmarkPoints = polygonPoints(
    data.map((item) => item.benchmark),
    total,
  )

  return (
    <div className={cx('w-full', className)}>
      <svg viewBox={`0 0 ${SIZE} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label="简历五维能力雷达图">
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <polygon
            key={ratio}
            points={polygonPoints(data.map(() => ratio * 100), total)}
            fill={ratio === 1 ? 'rgba(248, 250, 252, 0.65)' : 'none'}
            stroke="#E2E8F0"
            strokeWidth="1"
          />
        ))}
        {data.map((item, index) => {
          const { x, y } = pointAt(index, total, 1)
          return (
            <line
              key={item.label}
              x1={CENTER_X}
              y1={CENTER_Y}
              x2={x}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
          )
        })}

        <polygon
          points={benchmarkPoints}
          fill="rgba(148, 163, 184, 0.08)"
          stroke="#94A3B8"
          strokeWidth="1.25"
          strokeDasharray="4 4"
          className="animate-fade-in"
        />
        <g className="animate-radar-in origin-center" style={{ transformOrigin: `${CENTER_X}px ${CENTER_Y}px` }}>
          <polygon
            points={valuePoints}
            fill="rgba(37, 99, 235, 0.16)"
            stroke="#2563EB"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {data.map((item, index) => {
            const { x, y } = pointAt(index, total, item.value / 100)
            return (
              <circle
                key={item.label}
                cx={x}
                cy={y}
                r="3.4"
                fill="#FFFFFF"
                stroke="#2563EB"
                strokeWidth="2"
              />
            )
          })}
        </g>

        {data.map((item, index) => {
          const angle = -Math.PI / 2 + (index * Math.PI * 2) / total
          const x = CENTER_X + Math.cos(angle) * (RADIUS + 30)
          const y = CENTER_Y + Math.sin(angle) * (RADIUS + 27)
          const anchor = x < CENTER_X - 12 ? 'end' : x > CENTER_X + 12 ? 'start' : 'middle'
          return (
            <g key={item.label}>
              <text
                x={x}
                y={y}
                textAnchor={anchor}
                fontSize="11"
                fontWeight="500"
                fill="#64748B"
                fontFamily="inherit"
              >
                {item.shortLabel}
              </text>
              <text
                x={x}
                y={y + 15}
                textAnchor={anchor}
                fontSize="12"
                fontWeight="600"
                fill={item.value >= item.benchmark ? '#2563EB' : '#B45309'}
                fontFamily="inherit"
              >
                {item.value}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="mt-1 flex items-center justify-center gap-5 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent-600" />
          当前简历
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-slate-400 bg-slate-100" />
          岗位基准线
        </span>
      </div>
    </div>
  )
}