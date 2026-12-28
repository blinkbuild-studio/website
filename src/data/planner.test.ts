import { describe, it, expect } from 'vitest'
import { cleanPlan, emptyPlan, formService, parts, planIndustries, writeBrief } from './planner'
import { services } from './services'
import { getProjectBySlug } from './projects'

describe('planner', () => {
  it('points only at services, demos and parts that exist', () => {
    for (const p of parts) {
      expect(services.some((s) => s.slug === p.service), p.service).toBe(true)
      for (const d of p.demos) expect(getProjectBySlug(d), d).toBeDefined()
    }
    for (const i of planIndustries) for (const u of i.usual) expect(parts.some((p) => p.id === u)).toBe(true)
  })
  it('drops unknown values from links and old saved plans', () => {
    expect(cleanPlan({ industry: 'x', parts: ['store', 'bad', 4], like: '<script>', timing: 'never' })).toEqual({ ...emptyPlan, parts: ['store'] })
    expect(cleanPlan(null)).toEqual(emptyPlan)
  })
  it('writes a brief without any price', () => {
    const plan = cleanPlan({ industry: 'clinic', parts: ['website', 'booking'], stage: 'new', ready: ['Logo'], timing: 'Within 3 months', note: 'Two branches' })
    const brief = writeBrief(plan, 'blinkbuild Clinic')
    expect(brief).toContain('Clinic or doctor')
    expect(brief).toContain('- Bookings')
    expect(brief).toContain('Two branches')
    expect(brief).not.toMatch(/₹|\$|price/i)
    expect(formService(plan)).toBe('Website Development')
  })
})
