import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Hero } from './Hero'

describe('Hero', () => {
  it('shows the headline straight away, without waiting for scroll or 3D', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
    render(<MemoryRouter><Hero /></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible()
    expect(screen.getByRole('link', { name: /start your project/i })).toHaveAttribute('href', '/contact/')
  })
})
