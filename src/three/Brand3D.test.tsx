import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { Brand3D } from './Brand3D'

describe('Brand3D', () => {
  it('shows the still picture and never mounts a canvas when reduced motion is set', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }))
    const { container } = render(<Brand3D kind="logo" />)
    expect(container.querySelector('img')?.getAttribute('src')).toContain('images/3d/logo.webp')
    expect(container.querySelector('canvas')).toBeNull()
  })
})
