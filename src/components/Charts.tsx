import { animate, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { EASE } from '../lib/motion'
import type { Segment } from '../types'
import { ChartIcon } from './Icons'

const numberFormat = new Intl.NumberFormat('en-IN')

/** Counts up to the value once, when the chart first appears. */
function useCountUp<T extends Element>(value: number) {
  const ref = useRef<T>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node || reduceMotion) return
    const controls = animate(0, value, {
      duration: 1.1,
      ease: EASE,
      onUpdate: (latest) => {
        node.textContent = numberFormat.format(Math.round(latest))
      },
    })
    return () => controls.stop()
  }, [value, reduceMotion])

  return ref
}

interface LegendProps {
  segments: Segment[]
  active: string | null
  onActive: (label: string | null) => void
}

function Legend({ segments, active, onActive }: LegendProps) {
  return (
    <ul className="legend" onPointerLeave={() => onActive(null)}>
      {segments.map((segment) => (
        <li
          key={segment.label}
          className={active && active !== segment.label ? 'dimmed' : undefined}
          onPointerEnter={() => onActive(segment.label)}
        >
          <span className="legend-dot" style={{ background: segment.color }} />
          {segment.label} ({numberFormat.format(segment.value)})
        </li>
      ))}
    </ul>
  )
}

export function DonutChart({ segments, totalLabel }: { segments: Segment[]; totalLabel: string }) {
  const [active, setActive] = useState<string | null>(null)
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const totalRef = useCountUp<SVGTSpanElement>(total)

  // Each arc starts where the previous ones ended. Fractions run from 0 to 1 around the ring.
  const toFraction = (value: number) => (total === 0 ? 0 : value / total)
  const arcs = segments.map((segment, index) => {
    const before = segments.slice(0, index).reduce((sum, earlier) => sum + earlier.value, 0)
    return { ...segment, fraction: toFraction(segment.value), start: toFraction(before) }
  })

  const summary = segments.map((segment) => `${segment.label} ${segment.value}`).join(', ')

  return (
    <div className="chart-row">
      <svg className="donut" viewBox="0 0 120 120" role="img" aria-label={`${totalLabel} ${total}: ${summary}`}>
        <circle cx="60" cy="60" r="46" fill="none" className="donut-track" strokeWidth="18" />
        <g transform="rotate(-90 60 60)">
          {arcs.map((arc, index) => (
            <motion.circle
              key={arc.label}
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke={arc.color}
              initial={{ pathLength: 0, pathOffset: arc.start }}
              animate={{
                pathLength: arc.fraction,
                pathOffset: arc.start,
                strokeWidth: active === arc.label ? 22 : 18,
                opacity: active && active !== arc.label ? 0.35 : 1,
              }}
              transition={{
                pathLength: { duration: 1.1, ease: EASE, delay: 0.15 + index * 0.08 },
                default: { duration: 0.25, ease: EASE },
              }}
              onPointerEnter={() => setActive(arc.label)}
              onPointerLeave={() => setActive(null)}
            />
          ))}
        </g>
        <text x="60" y="59" textAnchor="middle" className="donut-total">
          <tspan ref={totalRef}>{numberFormat.format(total)}</tspan>
        </text>
        <text x="60" y="73" textAnchor="middle" className="donut-label">
          {totalLabel}
        </text>
      </svg>
      <Legend segments={segments} active={active} onActive={setActive} />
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
  const [active, setActive] = useState<string | null>(null)
  const totalRef = useCountUp<HTMLElement>(total)
  const sum = segments.reduce((acc, segment) => acc + segment.value, 0)
  const summary = segments.map((segment) => `${segment.label} ${segment.value}`).join(', ')

  return (
    <div className="bar-chart">
      <p className="bar-total">
        <strong ref={totalRef}>{numberFormat.format(total)}</strong> {totalLabel}
      </p>
      <div className="bar-track" role="img" aria-label={`${totalLabel} ${total}: ${summary}`}>
        {segments.map((segment, index) => (
          <motion.span
            key={segment.label}
            style={{ background: segment.color, flexGrow: sum === 0 ? 1 : segment.value, originX: 0 }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1, opacity: active && active !== segment.label ? 0.35 : 1 }}
            transition={{
              scaleX: { duration: 0.8, ease: EASE, delay: 0.2 + index * 0.09 },
              default: { duration: 0.25, ease: EASE },
            }}
            onPointerEnter={() => setActive(segment.label)}
            onPointerLeave={() => setActive(null)}
          />
        ))}
      </div>
      <Legend segments={segments} active={active} onActive={setActive} />
    </div>
  )
}

export function EmptyChart() {
  return (
    <div className="empty-chart">
      <ChartIcon size={38} weight="thin" className="empty-icon" aria-hidden="true" />
      <p>No Graph data available!</p>
    </div>
  )
}
