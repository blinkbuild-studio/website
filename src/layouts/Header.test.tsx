import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Header } from './Header'

describe('Header', () => {
  it('marks the current page and offers search and the planner', () => {
    render(<MemoryRouter initialEntries={['/about/']}><Header /></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: /search the site/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /plan your project/i })).toHaveAttribute('href', '/plan/')
  })
  it('opens the menu and closes it with Escape', () => {
    render(<MemoryRouter><Header /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }))
    expect(screen.getByRole('navigation', { name: 'Menu' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('navigation', { name: 'Menu' })).toBeNull()
  })
})
