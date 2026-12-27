import type { Segment } from '../types'
import { ChartIcon } from './Icons'

const numberFormat = new Intl.NumberFormat('en-IN')

function Legend({ segments }: { segments: Segment[] }) {
  return (
    <ul className="legend">
      {segments.map((segment) => (
        <li key={segment.label}>
          <span className="legend-dot" style={{ background: segment.color }} />
          {segment.label} ({numberFormat.format(segment.value)})
        </li>
      ))}
    </ul>
  )
}

export function DonutChart({ segments, totalLabel }: { segments: Segment[]; totalLabel: string }) {
  const radius = 46
  const circumference = 2 * Math.PI * radius
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)

  // Each arc starts where the previous ones ended.
  const toLength = (value: number) => (total === 0 ? 0 : (value / total) * circumference)
  const arcs = segments.map((segment, index) => {
    const before = segments.slice(0, index).reduce((sum, earlier) => sum + earlier.value, 0)
    return { ...segment, length: toLength(segment.value), offset: toLength(before) }
  })

  const summary = segments.map((segment) => `${segment.label} ${segment.value}`).join(', ')

  return (
    <div className="chart-row">
      <svg className="donut" viewBox="0 0 120 120" role="img" aria-label={`${totalLabel} ${total}: ${summary}`}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#eef1f6" strokeWidth="18" />
        {arcs.map((arc) => (
          <circle
            key={arc.label}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={arc.color}
            strokeWidth="18"
            strokeDasharray={`${arc.length} ${circumference - arc.length}`}
            strokeDashoffset={-arc.offset}
            transform="rotate(-90 60 60)"
          />
        ))}
        <text x="60" y="58" textAnchor="middle" className="donut-total">
          {numberFormat.format(total)}
        </text>
        <text x="60" y="72" textAnchor="middle" className="donut-label">
          {totalLabel}
        </text>
      </svg>
      <Legend segments={segments} />
    </div>
  )
}

export function BarChart({
  segments,
  total,
  totalLabel,
}: {
  segments: Segment[]
  total: number
  totalLabel: string
}) {
  const sum = segments.reduce((acc, segment) => acc + segment.value, 0)
  const summary = segments.map((segment) => `${segment.label} ${segment.value}`).join(', ')

  return (
    <div className="bar-chart">
      <p className="bar-total">
        <strong>{numberFormat.format(total)}</strong> {totalLabel}
      </p>
      <div className="bar-track" role="img" aria-label={`${totalLabel} ${total}: ${summary}`}>
        {segments.map((segment) => (
          <span
            key={segment.label}
            style={{ background: segment.color, flexGrow: sum === 0 ? 1 : segment.value }}
          />
        ))}
      </div>
      <Legend segments={segments} />
    </div>
  )
}

export function EmptyChart() {
  return (
    <div className="empty-chart">
      <ChartIcon size={36} />
      <p>No Graph data available!</p>
    </div>
  )
}
