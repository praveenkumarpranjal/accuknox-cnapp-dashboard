import type { Widget } from '../types'
import { BarChart, DonutChart, EmptyChart } from './Charts'
import { CloseIcon } from './Icons'

interface Props {
  widget: Widget
  onRemove: () => void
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

export function WidgetCard({ widget, onRemove }: Props) {
  return (
    <article className="card widget" aria-label={widget.name}>
      <header className="widget-head">
        <h3>{widget.name}</h3>
        <button
          type="button"
          className="icon-button remove-button"
          onClick={onRemove}
          aria-label={`Remove ${widget.name}`}
          title="Remove widget"
        >
          <CloseIcon size={14} />
        </button>
      </header>
      <div className="widget-body">
        <WidgetBody widget={widget} />
      </div>
    </article>
  )
}
