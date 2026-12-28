import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { projects } from '../data/projects'
import { industries } from '../data/content'
import Home from './Home'

vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))

describe('Home', () => {
  it('has one h1, a link to every demo and a planner link for every industry', () => {
    const { container } = render(<HelmetProvider><MemoryRouter><Home /></MemoryRouter></HelmetProvider>)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    for (const p of projects) expect(hrefs).toContain(p.liveUrl)
    for (const i of industries) expect(hrefs).toContain(`/plan/?for=${i.plan}`)
  })
})
