import { AnimatePresence, motion } from 'motion/react'
import { EASE } from '../lib/motion'
import type { Category } from '../types'
import { PlusIcon } from './Icons'
import { WidgetCard } from './WidgetCard'

interface Props {
  category: Category
  /** How many widgets sit above this category, so the load-in runs top to bottom. */
  orderOffset: number
  onAddWidget: (categoryId: string) => void
  onRemoveWidget: (categoryId: string, widgetId: string) => void
}

export function CategorySection({ category, orderOffset, onAddWidget, onRemoveWidget }: Props) {
  const visibleWidgets = category.widgets.filter((widget) => widget.visible)

  return (
    <motion.section
      layout="position"
      className="category"
      aria-labelledby={`category-${category.id}`}
      transition={{ layout: { duration: 0.45, ease: EASE } }}
    >
      <h2 id={`category-${category.id}`}>{category.name}</h2>
      <div className="widget-grid">
        <AnimatePresence mode="popLayout" initial>
          {visibleWidgets.map((widget, index) => (
            <WidgetCard
              key={widget.id}
              widget={widget}
              order={orderOffset + index}
              onRemove={() => onRemoveWidget(category.id, widget.id)}
            />
          ))}
        </AnimatePresence>
        <motion.div
          layout
          className="card add-card"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.6, ease: EASE, delay: 0.25 } }}
          transition={{ layout: { duration: 0.45, ease: EASE } }}
        >
          <button
            type="button"
            className="button button-outline add-button"
            onClick={() => onAddWidget(category.id)}
            aria-label={`Add widget to ${category.name}`}
          >
            <PlusIcon size={13} weight="bold" aria-hidden="true" className="add-plus" />
            Add Widget
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}
