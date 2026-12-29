import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import Home from './page'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }) }))

test('home page shows the game name', () => {
  render(<Home />)
  expect(screen.getByRole('heading', { level: 1, name: 'Jegpardy' })).toBeTruthy()
})
