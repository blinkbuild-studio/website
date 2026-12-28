import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Plan from './Plan'
import Contact from './Contact'

vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }))
vi.stubGlobal('scrollTo', () => {})
const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)

const open = (at: string) =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[at]}>
        <Routes>
          <Route path="/plan/" element={<Plan />} />
          <Route path="/contact/" element={<Contact />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  )

describe('project planner', () => {
  beforeEach(() => localStorage.clear())

  it('walks from business to a brief that fills the contact form, and sends nothing by itself', () => {
    open('/plan/')
    fireEvent.click(screen.getByLabelText('Restaurant or cafe'))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add these' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'See your brief' }))
    expect(document.querySelector('[data-brief]')?.textContent).toContain('- Bookings')
    fireEvent.click(screen.getByRole('button', { name: /continue to the contact form/i }))
    expect((screen.getByLabelText('About the project') as HTMLTextAreaElement).value).toContain('Restaurant or cafe')
    expect((screen.getByLabelText('What do you need?') as HTMLSelectElement).value).toBe('Website Development')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('checks the contact form before sending, and the hidden trap field stops bots', () => {
    open('/contact/')
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(6)
    expect(screen.getByLabelText('Your name')).toHaveFocus()
    fireEvent.change(document.querySelector('#website')!, { target: { value: 'bot' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('starts on step two when the link names the business', () => {
    open('/plan/?for=clinic')
    expect(screen.getByRole('heading', { name: 'What should we build or run for you?' })).toBeInTheDocument()
  })
})
