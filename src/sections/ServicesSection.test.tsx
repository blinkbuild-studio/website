import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ServicesSection } from './ServicesSection'
import { softwareServices, marketingServices } from '../data/services'

describe('ServicesSection', () => {
  it('links to every service page', () => {
    const { container } = render(<MemoryRouter><ServicesSection /></MemoryRouter>)
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    for (const s of [...softwareServices, ...marketingServices]) expect(hrefs).toContain(`/${s.slug}/`)
  })
})
