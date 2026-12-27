export interface Segment {
  label: string
  value: number
  color: string
}

export type Chart =
  | { type: 'donut'; totalLabel: string; segments: Segment[] }
  | { type: 'bar'; total: number; totalLabel: string; segments: Segment[] }
  | { type: 'empty' }

/** A widget as written in dashboard.json. */
export interface WidgetSeed {
  id: string
  name: string
  text: string
  chart?: Chart
}

export interface CategorySeed {
  id: string
  name: string
  shortName: string
  widgets: WidgetSeed[]
}

export interface DashboardSeed {
  title: string
  categories: CategorySeed[]
}

/** A widget in the store: the seed plus what the user has done to it. */
export interface Widget extends WidgetSeed {
  /** false once the user removes it from its category. It stays in the Add Widget list. */
  visible: boolean
  /** true for widgets the user created. */
  custom: boolean
}

export interface Category extends Omit<CategorySeed, 'widgets'> {
  widgets: Widget[]
}

export interface NewWidget {
  categoryId: string
  name: string
  text: string
}
