import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AddWidgetDrawer } from './components/AddWidgetDrawer'
import { CategorySection } from './components/CategorySection'
import {
  BellIcon,
  CaretDownIcon,
  CaretRightIcon,
  ClockIcon,
  MoreIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  UserIcon,
} from './components/Icons'
import { EASE } from './lib/motion'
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
  const [menuOpen, setMenuOpen] = useState(false)
  // Changing this key redraws the widgets, which replays their charts.
  const [refreshKey, setRefreshKey] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)
  const closeDrawer = useCallback(() => setDrawerCategoryId(null), [])

  // The more-actions menu closes on Escape or a click anywhere outside it.
  useEffect(() => {
    if (!menuOpen) return
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const shownCategories = filterCategories(categories, query)
  const searching = query.trim() !== ''
  const matchCount = countVisible(shownCategories)

  // Running total of visible widgets above each category, so the load-in runs top to bottom.
  const orderOffsets = shownCategories.map((_, index) =>
    countVisible(shownCategories.slice(0, index)),
  )

  function handleReset() {
    setMenuOpen(false)
    if (window.confirm('Reset the dashboard to its default widgets? Widgets you created will be removed.')) {
      resetDashboard()
      setRefreshKey((key) => key + 1)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <header className="topbar">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span>Home</span>
          <CaretRightIcon size={10} weight="bold" aria-hidden="true" />
          <strong aria-current="page">Dashboard V2</strong>
        </nav>
        <label className="search-field topbar-search">
          <SearchIcon size={14} aria-hidden="true" />
          <span className="sr-only">Search widgets</span>
          <input
            type="search"
            placeholder="Search anything..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="topbar-user" aria-hidden="true">
          <BellIcon size={17} />
          <span className="avatar">
            <UserIcon size={14} weight="fill" />
          </span>
        </div>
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
              Add Widget <PlusIcon size={13} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="button button-outline button-square refresh-button"
              onClick={() => setRefreshKey((key) => key + 1)}
              aria-label="Refresh dashboard"
              title="Refresh dashboard"
            >
              <RefreshIcon size={15} aria-hidden="true" />
            </button>
            <div className="menu-wrap" ref={menuRef}>
              <button
                type="button"
                className="button button-outline button-square"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="More actions"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                title="More actions"
              >
                <MoreIcon size={16} weight="bold" aria-hidden="true" />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="menu"
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: EASE }}
                  >
                    <button type="button" role="menuitem" onClick={handleReset}>
                      Reset dashboard
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <label className="range-select">
              <span className="range-clock">
                <ClockIcon size={12} weight="fill" aria-hidden="true" />
              </span>
              <span className="sr-only">Time range</span>
              <select value={timeRange} onChange={(event) => setTimeRange(event.target.value)}>
                {TIME_RANGES.map((range) => (
                  <option key={range}>{range}</option>
                ))}
              </select>
              <CaretDownIcon size={11} weight="bold" aria-hidden="true" />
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

        <LayoutGroup key={refreshKey}>
          {shownCategories.map((category, index) => (
            <CategorySection
              key={category.id}
              category={category}
              orderOffset={orderOffsets[index]}
              onAddWidget={setDrawerCategoryId}
              onRemoveWidget={removeWidget}
            />
          ))}
        </LayoutGroup>
      </main>

      <AnimatePresence>
        {drawerCategoryId !== null && (
          <AddWidgetDrawer key="drawer" initialCategoryId={drawerCategoryId} onClose={closeDrawer} />
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
