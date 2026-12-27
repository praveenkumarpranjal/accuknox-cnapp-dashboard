import { describe, expect, it } from 'vitest'
import { filterCategories, matchesQuery } from '../lib/search'
import { buildCategories, seed, useDashboardStore } from './dashboardStore'

const store = () => useDashboardStore.getState()
const category = (id: string) => store().categories.find((c) => c.id === id)!

describe('dashboard.json', () => {
  it('has categories, each holding a list of widgets with unique ids', () => {
    expect(seed.categories.length).toBeGreaterThan(1)
    const ids = seed.categories.flatMap((c) => c.widgets.map((w) => w.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(seed.categories.some((c) => c.widgets.length > 1)).toBe(true)
  })

  it('becomes store state with every widget visible', () => {
    const built = buildCategories(seed)
    expect(built.flatMap((c) => c.widgets).every((w) => w.visible && !w.custom)).toBe(true)
  })
})

describe('dashboard store', () => {
  it('adds a widget with a name and text to the chosen category only', () => {
    const before = category('cwpp').widgets.length
    const id = store().addWidget({ categoryId: 'cwpp', name: '  Pod Restarts ', text: 'Restarts per pod' })

    expect(id).not.toBeNull()
    expect(category('cwpp').widgets).toHaveLength(before + 1)
    expect(category('cwpp').widgets.at(-1)).toMatchObject({
      name: 'Pod Restarts',
      text: 'Restarts per pod',
      visible: true,
      custom: true,
    })
    expect(category('cspm').widgets.some((w) => w.name === 'Pod Restarts')).toBe(false)
  })

  it('refuses a widget with an empty name or an unknown category', () => {
    expect(store().addWidget({ categoryId: 'cwpp', name: '   ', text: 'x' })).toBeNull()
    expect(store().addWidget({ categoryId: 'nope', name: 'A', text: 'x' })).toBeNull()
  })

  it('removes a widget from its category but keeps it in the list for adding back', () => {
    store().removeWidget('cspm', 'cloud-accounts')

    const widget = category('cspm').widgets.find((w) => w.id === 'cloud-accounts')
    expect(widget?.visible).toBe(false)
  })

  it('applies checkbox changes and new widgets together', () => {
    store().removeWidget('cspm', 'cloud-accounts')
    store().applyChanges(
      { 'cloud-accounts': true, 'workload-alerts': false },
      [{ categoryId: 'ticket', name: 'SLA Breaches', text: '' }],
    )

    expect(category('cspm').widgets.find((w) => w.id === 'cloud-accounts')?.visible).toBe(true)
    expect(category('cwpp').widgets.find((w) => w.id === 'workload-alerts')?.visible).toBe(false)
    expect(category('ticket').widgets.at(-1)).toMatchObject({ name: 'SLA Breaches', custom: true })
  })

  it('saves the layout to localStorage and resets to the JSON defaults', () => {
    store().addWidget({ categoryId: 'cspm', name: 'Saved Widget', text: 'kept' })
    expect(localStorage.getItem('cnapp-dashboard-v1')).toContain('Saved Widget')

    store().resetDashboard()
    expect(store().categories).toEqual(buildCategories(seed))
  })
})

describe('search', () => {
  it('matches on name or text, ignoring case and extra spaces', () => {
    const widget = { name: 'Cloud Accounts', text: 'Linked accounts' }
    expect(matchesQuery(widget, '  CLOUD ')).toBe(true)
    expect(matchesQuery(widget, 'linked')).toBe(true)
    expect(matchesQuery(widget, 'registry')).toBe(false)
    expect(matchesQuery(widget, '')).toBe(true)
  })

  it('filters widgets across every category', () => {
    const result = filterCategories(store().categories, 'image')
    const names = result.flatMap((c) => c.widgets.map((w) => w.name))
    expect(names).toEqual(['Image Risk Assessment', 'Image Security Issues'])
    expect(result).toHaveLength(store().categories.length)
  })
})
