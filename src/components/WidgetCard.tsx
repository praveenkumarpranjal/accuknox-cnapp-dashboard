import { motion } from 'motion/react'
import type { Ref } from 'react'
import { EASE } from '../lib/motion'
import type { Widget } from '../types'
import { BarChart, DonutChart, EmptyChart } from './Charts'
import { CloseIcon } from './Icons'

interface Props {
  widget: Widget
  /** Position on the page, used to stagger the first load-in. */
  order: number
  onRemove: () => void
  ref?: Ref<HTMLElement>
}

function WidgetBody({ widget }: { widget: Widget }) {
  const chart = widget.chart
  if (!chart) return <p className="widget-text">{widget.text}</p>
  if (chart.type === 'donut') return <DonutChart segments={chart.segments} totalLabel={chart.totalLabel} />
  if (chart.type === 'bar') {
    return <BarChart segments={chart.segments} total={chart.total} totalLabel={chart.totalLabel} />
  }
  return <EmptyChart />
}

export function WidgetCard({ widget, order, onRemove, ref }: Props) {
  return (
    <motion.article
      ref={ref}
      layout
      className="card widget"
      aria-label={widget.name}
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.6, ease: EASE, delay: Math.min(order, 10) * 0.05 },
      }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.3, ease: 'easeIn' } }}
      whileHover={{ y: -2, transition: { duration: 0.3, ease: EASE } }}
      transition={{ layout: { duration: 0.45, ease: EASE } }}
    >
      <header className="widget-head">
        <h3>{widget.name}</h3>
        <button
          type="button"
          className="icon-button remove-button"
          onClick={onRemove}
          aria-label={`Remove ${widget.name}`}
          title="Remove widget"
        >
          <CloseIcon size={14} weight="bold" aria-hidden="true" />
        </button>
      </header>
      <div className="widget-body">
        <WidgetBody widget={widget} />
      </div>
    </motion.article>
  )
}
