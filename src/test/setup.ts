import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'
import { afterEach, beforeEach } from 'vitest'
import { useDashboardStore } from '../store/dashboardStore'

// Animations finish instantly in tests, so they check behaviour and not timing.
MotionGlobalConfig.skipAnimations = true

beforeEach(() => {
  localStorage.clear()
  useDashboardStore.getState().resetDashboard()
})

afterEach(() => {
  cleanup()
})
