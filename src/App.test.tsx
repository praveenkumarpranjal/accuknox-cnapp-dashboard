import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

const section = (name: string) => screen.getByRole('region', { name })

describe('dashboard page', () => {
  it('renders every category and widget from the JSON', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: 'CNAPP Dashboard' })).toBeInTheDocument()
    expect(within(section('CSPM Executive Dashboard')).getByRole('article', { name: 'Cloud Accounts' })).toBeInTheDocument()
    expect(within(section('Registry Scan')).getByRole('article', { name: 'Image Risk Assessment' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(7)
  })

  it('adds a widget with a name and text to the category whose button was clicked', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Add widget to CWPP Dashboard' }))
    const dialog = screen.getByRole('dialog', { name: 'Add Widget' })
    expect(within(dialog).getByRole('tab', { name: 'CWPP' })).toHaveAttribute('aria-selected', 'true')

    await user.type(within(dialog).getByLabelText('Widget name'), 'Pod Restarts')
    await user.type(within(dialog).getByLabelText('Widget text'), 'Restarts in the last day')
    await user.click(within(dialog).getByRole('button', { name: 'Confirm' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const card = within(section('CWPP Dashboard')).getByRole('article', { name: 'Pod Restarts' })
    expect(within(card).getByText('Restarts in the last day')).toBeInTheDocument()
  })

  it('shows an error instead of adding a widget without a name', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Add widget to Ticket' }))
    await user.click(screen.getByRole('button', { name: 'Add to list' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a widget name.')
  })

  it('removes a widget with its cross icon', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Remove Workload Alerts' }))

    await waitFor(() =>
      expect(screen.queryByRole('article', { name: 'Workload Alerts' })).not.toBeInTheDocument(),
    )
  })

  it('removes a widget by unchecking it in the panel, and adds it back by checking it', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Add widget to CSPM Executive Dashboard' }))
    await user.click(screen.getByRole('checkbox', { name: 'Cloud Accounts' }))
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    await waitFor(() =>
      expect(screen.queryByRole('article', { name: 'Cloud Accounts' })).not.toBeInTheDocument(),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Add widget to CSPM Executive Dashboard' }))
    expect(screen.getByRole('checkbox', { name: 'Cloud Accounts' })).not.toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: 'Cloud Accounts' }))
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(screen.getByRole('article', { name: 'Cloud Accounts' })).toBeInTheDocument()
  })

  it('changes nothing when the panel is cancelled', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Add widget to CSPM Executive Dashboard' }))
    await user.click(screen.getByRole('checkbox', { name: 'Cloud Accounts' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByRole('article', { name: 'Cloud Accounts' })).toBeInTheDocument()
  })

  it('searches widgets across all categories from the top bar', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('searchbox', { name: 'Search widgets' }), 'alerts')

    await waitFor(() =>
      expect(screen.getAllByRole('article').map((card) => card.getAttribute('aria-label'))).toEqual([
        'Top 5 Namespace Specific Alerts',
        'Workload Alerts',
      ]),
    )
    expect(screen.getByRole('status')).toHaveTextContent('2 widgets match “alerts”.')
  })

  it('resets to the default widgets from the more-actions menu', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Remove Workload Alerts' }))
    await waitFor(() =>
      expect(screen.queryByRole('article', { name: 'Workload Alerts' })).not.toBeInTheDocument(),
    )

    await user.click(screen.getByRole('button', { name: 'More actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Reset dashboard' }))

    expect(await screen.findByRole('article', { name: 'Workload Alerts' })).toBeInTheDocument()
  })

  it('searches the list of all widgets inside the panel', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /^Add Widget$/ }))
    await user.type(screen.getByRole('searchbox', { name: 'Search all widgets' }), 'image')

    expect(screen.getAllByRole('checkbox').map((box) => box.closest('label')?.textContent)).toEqual([
      'Image Risk AssessmentImage',
      'Image Security IssuesImage',
    ])
  })
})
