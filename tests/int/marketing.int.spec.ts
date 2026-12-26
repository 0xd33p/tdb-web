import { describe, expect, it } from 'vitest'

import { discounted } from '../../src/features/marketing/coupon'
import { textToHtml } from '../../src/features/marketing/mail'
import { dueStep } from '../../src/features/marketing/sequence'

describe('discounted', () => {
  it('never reaches free or raises the price', () => {
    expect(discounted(199000, 'percent', 20)).toBe(159200)
    expect(discounted(199000, 'amount', 50000)).toBe(149000)
    expect(discounted(199000, 'percent', 100)).toBeNull()
    expect(discounted(199000, 'amount', 199000)).toBeNull()
    expect(discounted(199000, 'amount', 0)).toBeNull()
  })
})

describe('dueStep', () => {
  const steps = [{ delayDays: 5 }, { delayDays: 2 }]
  const start = '2026-01-01T00:00:00Z'
  const at = (day: number) => Date.parse(start) + day * 86_400_000

  it('sends each email once, in order, when its day arrives', () => {
    expect(dueStep(steps, start, 0, at(1))).toBeNull()
    expect(dueStep(steps, start, 0, at(9))).toEqual({ delayDays: 2 })
    expect(dueStep(steps, start, 2, at(4))).toBeNull()
    expect(dueStep(steps, start, 2, at(5))).toEqual({ delayDays: 5 })
    expect(dueStep(steps, start, 5, at(99))).toBeNull()
  })
})

describe('textToHtml', () => {
  it('escapes markup and links https addresses', () => {
    const html = textToHtml('<b>"x"</b>\n\nXem https://example.com/a.')
    expect(html).not.toContain('<b>')
    expect(html).toContain('<a href="https://example.com/a">https://example.com/a</a>.')
  })
})
