import { motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { EASE, SPRING } from '../lib/motion'
import { matchesQuery } from '../lib/search'
import { MAX_NAME_LENGTH, MAX_TEXT_LENGTH, useDashboardStore } from '../store/dashboardStore'
import type { NewWidget } from '../types'
import { CloseIcon, PlusIcon, SearchIcon } from './Icons'

interface Props {
  initialCategoryId: string
  onClose: () => void
}

interface PendingWidget extends NewWidget {
  tempId: string
}

/**
 * The right-side "Add Widget" panel.
 * Everything here is a draft: nothing changes on the dashboard until Confirm is pressed.
 */
export function AddWidgetDrawer({ initialCategoryId, onClose }: Props) {
  const categories = useDashboardStore((state) => state.categories)
  const applyChanges = useDashboardStore((state) => state.applyChanges)

  const [activeId, setActiveId] = useState(initialCategoryId)
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState<PendingWidget[]>([])
  // Draft checkbox states, keyed by widget id. Starts as a copy of what is on the dashboard.
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      categories.flatMap((category) => category.widgets.map((widget) => [widget.id, widget.visible])),
    ),
  )

  const panelRef = useRef<HTMLDivElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const errorId = useId()

  const activeCategory = categories.find((category) => category.id === activeId) ?? categories[0]

  // Keyboard handling: Escape closes, Tab stays inside the panel, focus returns to the opener.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    panel?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    document.body.classList.add('no-scroll')

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const focusable = panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('no-scroll')
      opener?.focus()
    }
  }, [onClose])

  // With a search term the list covers every category; without one it shows the active tab.
  const rows = useMemo(() => {
    const searching = search.trim() !== ''
    const existing = categories.flatMap((category) =>
      category.widgets
        .filter((widget) => (searching ? matchesQuery(widget, search) : category.id === activeId))
        .map((widget) => ({
          id: widget.id,
          name: widget.name,
          categoryName: category.shortName,
          isNew: false,
        })),
    )
    const added = pending
      .filter((widget) => (searching ? matchesQuery(widget, search) : widget.categoryId === activeId))
      .map((widget) => ({
        id: widget.tempId,
        name: widget.name,
        categoryName: categories.find((category) => category.id === widget.categoryId)?.shortName ?? '',
        isNew: true,
      }))
    return { searching, items: [...existing, ...added] }
  }, [categories, pending, search, activeId])

  function addToDraft(): boolean {
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Enter a widget name.')
      nameInputRef.current?.focus()
      return false
    }
    setPending((list) => [
      ...list,
      { tempId: `new-${list.length}-${Date.now()}`, categoryId: activeId, name: trimmed, text: text.trim() },
    ])
    setName('')
    setText('')
    setError('')
    return true
  }

  function confirm() {
    // If the form still holds a name that was not added to the list yet, include it.
    const leftover: NewWidget[] = name.trim() ? [{ categoryId: activeId, name, text }] : []
    applyChanges(checked, [...pending, ...leftover])
    onClose()
  }

  return (
    <motion.div
      className="drawer-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={panelRef}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%', transition: { duration: 0.28, ease: EASE } }}
        transition={SPRING}
      >
        <header className="drawer-head">
          <h2 id={titleId}>Add Widget</h2>
          <button type="button" className="icon-button on-dark" onClick={onClose} aria-label="Close">
            <CloseIcon size={16} weight="bold" aria-hidden="true" />
          </button>
        </header>

        <div className="drawer-body">
          <p className="drawer-intro">Personalise your dashboard by adding the following widget</p>

          <div className="tabs" role="tablist" aria-label="Categories">
            {categories.map((category, index) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`tab-${category.id}`}
                aria-selected={category.id === activeId}
                aria-controls="widget-list"
                className={category.id === activeId ? 'tab active' : 'tab'}
                onClick={() => setActiveId(category.id)}
                data-autofocus={category.id === initialCategoryId || (index === 0 && !initialCategoryId) ? '' : undefined}
              >
                {category.shortName}
                {category.id === activeId && (
                  <motion.span layoutId="tab-underline" className="tab-underline" transition={SPRING} />
                )}
              </button>
            ))}
          </div>

          <label className="search-field drawer-search">
            <SearchIcon size={15} aria-hidden="true" />
            <span className="sr-only">Search all widgets</span>
            <input
              type="search"
              placeholder="Search all widgets"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <div id="widget-list" role="tabpanel" aria-labelledby={`tab-${activeId}`}>
            {rows.items.length === 0 ? (
              <p className="drawer-empty">
                {rows.searching ? `No widgets match “${search.trim()}”.` : 'No widgets in this category yet. Create one below.'}
              </p>
            ) : (
              <ul className="check-list">
                {rows.items.map((row, index) => (
                  <motion.li
                    key={row.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EASE, delay: Math.min(index, 8) * 0.03 }}
                  >
                    {row.isNew ? (
                      <div className="check-row">
                        <input type="checkbox" checked readOnly aria-label={row.name} tabIndex={-1} />
                        <span className="check-name">{row.name}</span>
                        <span className="tag">New</span>
                        {rows.searching && <span className="tag muted">{row.categoryName}</span>}
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Discard ${row.name}`}
                          onClick={() => setPending((list) => list.filter((widget) => widget.tempId !== row.id))}
                        >
                          <CloseIcon size={12} weight="bold" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <label className="check-row">
                        <input
                          type="checkbox"
                          checked={checked[row.id] ?? false}
                          onChange={(event) => setChecked((state) => ({ ...state, [row.id]: event.target.checked }))}
                        />
                        <span className="check-name">{row.name}</span>
                        {rows.searching && <span className="tag muted">{row.categoryName}</span>}
                      </label>
                    )}
                  </motion.li>
                ))}
              </ul>
            )}
          </div>

          <form
            className="new-widget"
            onSubmit={(event) => {
              event.preventDefault()
              addToDraft()
            }}
            noValidate
          >
            <h3>Create a widget in {activeCategory.shortName}</h3>
            <label>
              Widget name
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                maxLength={MAX_NAME_LENGTH}
                placeholder="e.g. Top Failing Controls"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => {
                  setName(event.target.value)
                  if (error) setError('')
                }}
              />
            </label>
            {error && (
              <p className="field-error" id={errorId} role="alert">
                {error}
              </p>
            )}
            <label>
              Widget text
              <textarea
                value={text}
                rows={3}
                maxLength={MAX_TEXT_LENGTH}
                placeholder="Text shown inside the widget"
                onChange={(event) => setText(event.target.value)}
              />
            </label>
            <button type="submit" className="button button-outline">
              <PlusIcon size={13} weight="bold" aria-hidden="true" /> Add to list
            </button>
          </form>
        </div>

        <footer className="drawer-foot">
          <button type="button" className="button button-navy-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="button button-primary" onClick={confirm}>
            Confirm
          </button>
        </footer>
      </motion.div>
    </motion.div>
  )
}
