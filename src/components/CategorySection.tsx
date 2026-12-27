import type { Category } from '../types'
import { PlusIcon } from './Icons'
import { WidgetCard } from './WidgetCard'

interface Props {
  category: Category
  onAddWidget: (categoryId: string) => void
  onRemoveWidget: (categoryId: string, widgetId: string) => void
}

export function CategorySection({ category, onAddWidget, onRemoveWidget }: Props) {
  const visibleWidgets = category.widgets.filter((widget) => widget.visible)

  return (
    <section className="category" aria-labelledby={`category-${category.id}`}>
      <h2 id={`category-${category.id}`}>{category.name}</h2>
      <div className="widget-grid">
        {visibleWidgets.map((widget) => (
          <WidgetCard
            key={widget.id}
            widget={widget}
            onRemove={() => onRemoveWidget(category.id, widget.id)}
          />
        ))}
        <div className="card add-card">
          <button
            type="button"
            className="button button-outline"
            onClick={() => onAddWidget(category.id)}
            aria-label={`Add widget to ${category.name}`}
          >
            <PlusIcon size={14} /> Add Widget
          </button>
        </div>
      </div>
    </section>
  )
}
