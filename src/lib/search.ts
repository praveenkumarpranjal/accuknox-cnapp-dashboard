import type { Category, Widget } from '../types'

export function matchesQuery(widget: Pick<Widget, 'name' | 'text'>, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return widget.name.toLowerCase().includes(q) || widget.text.toLowerCase().includes(q)
}

/** Keeps every category, with only the widgets that match the query. */
export function filterCategories(categories: Category[], query: string): Category[] {
  if (!query.trim()) return categories
  return categories.map((category) => ({
    ...category,
    widgets: category.widgets.filter((widget) => matchesQuery(widget, query)),
  }))
}

export function countVisible(categories: Category[]): number {
  return categories.reduce(
    (total, category) => total + category.widgets.filter((widget) => widget.visible).length,
    0,
  )
}
