import { describe, expect, it } from 'vitest'
import { calculateCartTotal } from './CartUtil'

const food = (id, price) => ({ id, price, name: `food-${id}` })

describe('calculateCartTotal', () => {
  it('returns all zeros for an empty cart', () => {
    expect(calculateCartTotal([], {})).toEqual({
      subtotal: 0,
      shipping: 0,
      tax: 0,
      total: 0,
    })
  })

  it('sums price times quantity for a single item', () => {
    const result = calculateCartTotal([food('1', 100)], { 1: 2 })

    expect(result.subtotal).toBe(200)
    expect(result.shipping).toBe(10)
    expect(result.tax).toBeCloseTo(20)
    expect(result.total).toBeCloseTo(230)
  })

  it('sums multiple items with different quantities', () => {
    const result = calculateCartTotal([food('1', 100), food('2', 50)], { 1: 1, 2: 3 })

    expect(result.subtotal).toBe(250)
    expect(result.shipping).toBe(10)
    expect(result.tax).toBeCloseTo(25)
    expect(result.total).toBeCloseTo(285)
  })

  it('charges a flat shipping fee of 10 regardless of subtotal size', () => {
    const cheap = calculateCartTotal([food('1', 1)], { 1: 1 })
    const pricey = calculateCartTotal([food('1', 10000)], { 1: 1 })

    expect(cheap.shipping).toBe(10)
    expect(pricey.shipping).toBe(10)
  })

  it('does not charge shipping when the items add up to zero', () => {
    const result = calculateCartTotal([food('1', 0)], { 1: 5 })

    expect(result.subtotal).toBe(0)
    expect(result.shipping).toBe(0)
    expect(result.total).toBe(0)
  })

  it('applies a 10% tax on the subtotal', () => {
    const result = calculateCartTotal([food('1', 199.99)], { 1: 1 })

    expect(result.tax).toBeCloseTo(19.999)
    expect(result.total).toBeCloseTo(229.989)
  })

  it('yields NaN totals when an item has no quantity entry', () => {
    const result = calculateCartTotal([food('1', 100)], {})

    expect(result.subtotal).toBeNaN()
    expect(result.total).toBeNaN()
  })
})
