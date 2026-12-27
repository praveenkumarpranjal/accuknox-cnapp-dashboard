import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import seedJson from '../data/dashboard.json'
import type { Category, DashboardSeed, NewWidget, Widget } from '../types'

export const seed = seedJson as unknown as DashboardSeed

export const MAX_NAME_LENGTH = 60
export const MAX_TEXT_LENGTH = 300

export function buildCategories(data: DashboardSeed): Category[] {
  return data.categories.map((category) => ({
    ...category,
    widgets: category.widgets.map((widget) => ({ ...widget, visible: true, custom: false })),
  }))
}

let idCounter = 0
function makeWidgetId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  idCounter += 1
  return `${slug || 'widget'}-${Date.now().toString(36)}-${idCounter}`
}

function makeWidget(name: string, text: string): Widget {
  return {
    id: makeWidgetId(name),
    name: name.trim().slice(0, MAX_NAME_LENGTH),
    text: text.trim().slice(0, MAX_TEXT_LENGTH) || 'No text added yet.',
    visible: true,
    custom: true,
  }
}

interface DashboardState {
  categories: Category[]
  query: string
  setQuery: (query: string) => void
  /** Adds a widget to a category. Returns its id, or null if the name is empty or the category is unknown. */
  addWidget: (widget: NewWidget) => string | null
  /** Takes a widget off the dashboard. It stays in the Add Widget list, unchecked. */
  removeWidget: (categoryId: string, widgetId: string) => void
  /** Applies the Add Widget panel in one step: checkbox states plus any new widgets. */
  applyChanges: (visibility: Record<string, boolean>, newWidgets: NewWidget[]) => void
  resetDashboard: () => void
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      categories: buildCategories(seed),
      query: '',

      setQuery: (query) => set({ query }),

      addWidget: ({ categoryId, name, text }) => {
        if (!name.trim()) return null
        if (!get().categories.some((category) => category.id === categoryId)) return null
        const widget = makeWidget(name, text)
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? { ...category, widgets: [...category.widgets, widget] }
              : category,
          ),
        }))
        return widget.id
      },

      removeWidget: (categoryId, widgetId) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? {
                  ...category,
                  widgets: category.widgets.map((widget) =>
                    widget.id === widgetId ? { ...widget, visible: false } : widget,
                  ),
                }
              : category,
          ),
        })),

      applyChanges: (visibility, newWidgets) =>
        set((state) => ({
          categories: state.categories.map((category) => ({
            ...category,
            widgets: [
              ...category.widgets.map((widget) =>
                widget.id in visibility ? { ...widget, visible: visibility[widget.id] } : widget,
              ),
              ...newWidgets
                .filter((widget) => widget.categoryId === category.id && widget.name.trim())
                .map((widget) => makeWidget(widget.name, widget.text)),
            ],
          })),
        })),

      resetDashboard: () => set({ categories: buildCategories(seed), query: '' }),
    }),
    {
      name: 'cnapp-dashboard',
      version: 3,
      // Only the dashboard layout is saved. The search text starts empty on each visit.
      partialize: (state) => ({ categories: state.categories }),
      // Layouts saved by earlier versions used different chart colours, so start from the JSON again.
      migrate: (persisted, version) => (version < 3 ? {} : persisted) as Pick<DashboardState, 'categories'>,
    },
  ),
)
