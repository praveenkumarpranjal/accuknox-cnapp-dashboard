import { useCallback, useState } from 'react'
import { AddWidgetDrawer } from './components/AddWidgetDrawer'
import { CategorySection } from './components/CategorySection'
import { ClockIcon, PlusIcon, ResetIcon, SearchIcon } from './components/Icons'
import { countVisible, filterCategories } from './lib/search'
import { seed, useDashboardStore } from './store/dashboardStore'

const TIME_RANGES = ['Last 2 days', 'Last 7 days', 'Last 30 days']

export default function App() {
  const categories = useDashboardStore((state) => state.categories)
  const query = useDashboardStore((state) => state.query)
  const setQuery = useDashboardStore((state) => state.setQuery)
  const removeWidget = useDashboardStore((state) => state.removeWidget)
  const resetDashboard = useDashboardStore((state) => state.resetDashboard)

  // null = panel closed; otherwise the id of the category tab to open on.
  const [drawerCategoryId, setDrawerCategoryId] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState(TIME_RANGES[0])
  const closeDrawer = useCallback(() => setDrawerCategoryId(null), [])

  const shownCategories = filterCategories(categories, query)
  const searching = query.trim() !== ''
  const matchCount = countVisible(shownCategories)

  function handleReset() {
    if (window.confirm('Reset the dashboard to its default widgets? Widgets you created will be removed.')) {
      resetDashboard()
    }
  }

  return (
    <>
      <header className="topbar">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span>Home</span>
          <span aria-hidden="true">›</span>
          <strong aria-current="page">Dashboard V2</strong>
        </nav>
        <label className="search-field topbar-search">
          <SearchIcon size={14} />
          <span className="sr-only">Search widgets</span>
          <input
            type="search"
            placeholder="Search anything..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </header>

      <main className="page">
        <div className="page-head">
          <h1>{seed.title}</h1>
          <div className="page-actions">
            <button
              type="button"
              className="button button-outline"
              onClick={() => setDrawerCategoryId(categories[0].id)}
            >
              Add Widget <PlusIcon size={14} />
            </button>
            <button
              type="button"
              className="button button-outline button-square"
              onClick={handleReset}
              aria-label="Reset dashboard to default"
              title="Reset dashboard to default"
            >
              <ResetIcon size={14} />
            </button>
            <label className="range-select">
              <ClockIcon size={14} />
              <span className="sr-only">Time range</span>
              <select value={timeRange} onChange={(event) => setTimeRange(event.target.value)}>
                {TIME_RANGES.map((range) => (
                  <option key={range}>{range}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {searching && (
          <p className="search-note" role="status">
            {matchCount === 0
              ? `No widgets match “${query.trim()}”.`
              : `${matchCount} ${matchCount === 1 ? 'widget matches' : 'widgets match'} “${query.trim()}”.`}{' '}
            <button type="button" className="link-button" onClick={() => setQuery('')}>
              Clear search
            </button>
          </p>
        )}

        {shownCategories.map((category) => (
          <CategorySection
            key={category.id}
            category={category}
            onAddWidget={setDrawerCategoryId}
            onRemoveWidget={removeWidget}
          />
        ))}
      </main>

      {drawerCategoryId !== null && (
        <AddWidgetDrawer initialCategoryId={drawerCategoryId} onClose={closeDrawer} />
      )}
    </>
  )
}
