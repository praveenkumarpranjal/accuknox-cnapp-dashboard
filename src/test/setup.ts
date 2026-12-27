import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { useDashboardStore } from '../store/dashboardStore'

beforeEach(() => {
  localStorage.clear()
  useDashboardStore.getState().resetDashboard()
})

afterEach(() => {
  cleanup()
})
