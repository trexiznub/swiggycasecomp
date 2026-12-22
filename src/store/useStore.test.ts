import { beforeEach, describe, expect, it, vi } from 'vitest'

const mem = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k),
})
const { useStore, accuracyLabel } = await import('./useStore')
const { config, seed } = await import('../data')
const { breakEvenBatch, campusTotal, contributionPerOrder, normalTotal, riderCostPerOrder, savingShare } = await import('../lib/economics')
const { toMinutes } = await import('./clock')

const s = () => useStore.getState()
const SLOT = seed.demo.slotId
const find = (id: string) => s().orders.find((o) => o.id === id)!
beforeEach(() => s().resetDemo())

describe('economics: worked example in the guide', () => {
  it('matches P=160, N=15', () => {
    expect(riderCostPerOrder(15, config)).toBe(12)
    expect(contributionPerOrder(160, 15, config)).toBe(27)
    expect(breakEvenBatch(160, config)).toBeCloseTo(4.6, 1)
    expect(campusTotal(160, config)).toBe(175)
    expect(normalTotal(180, config)).toBe(220)
    expect(savingShare(175, 220)).toBeCloseTo(0.2, 1)
  })
})

describe('order lifecycle', () => {
  it('runs the full demo story', () => {
    const id = s().placeOrder('momo-steam', 'Large')!
    expect(find(id)).toMatchObject({ status: 'PLACED', total: 164, lockedItemPrice: 149 })
    s().setClock(toMinutes('19:00'))
    expect(find(id)).toMatchObject({ status: 'BATCH_LOCKED', pickupCode: 'B-47' })
    expect(s().placeOrder('momo-steam', 'Large')).toBeNull()
    s().markReady(SLOT, 'momo-point')
    expect(find(id).status).toBe('PICKED_UP')
    s().setClock(toMinutes('20:45'))
    expect(find(id).status).toBe('AT_PICKUP')
    s().collect(id)
    expect(accuracyLabel(s().accuracy['momo-point'])).toBe('94%')
    s().ratePortion(id, 'YES')
    expect(find(id)).toMatchObject({ status: 'RATED', total: 164 })
    expect(accuracyLabel(s().accuracy['momo-point'])).toBe('95%')
  })
  it('lowers the score on "Less than shown", once only', () => {
    const id = s().placeOrder('momo-steam', 'Large')!
    s().setClock(toMinutes('20:45'))
    s().collect(id)
    s().ratePortion(id, 'LESS')
    s().ratePortion(id, 'LESS')
    expect(s().accuracy['momo-point']).toEqual({ yes: 34, total: 37 })
    expect(accuracyLabel(s().accuracy['momo-point'])).toBe('92%')
  })
  it('ignores steps taken out of order, and never moves the clock back', () => {
    const id = s().placeOrder('momo-steam', 'Regular')!
    s().collect(id); s().ratePortion(id, 'YES'); s().markReady(SLOT, 'momo-point')
    expect(find(id).status).toBe('PLACED')
    s().setClock(0)
    expect(s().clock).toBe(toMinutes('18:10'))
  })
  it('gives every order in a slot a unique pickup code', () => {
    s().placeOrder('momo-steam', 'Large'); s().addFakeOrders(30); s().setClock(toMinutes('19:00'))
    const codes = s().orders.filter((o) => o.slotId === SLOT).map((o) => o.pickupCode)
    expect(codes.every((c) => /^B-\d\d$/.test(c!))).toBe(true)
    expect(new Set(codes).size).toBe(codes.length)
  })
  it('enforces the capacity cap and restaurant pause', () => {
    expect(s().placeOrder('momo-steam', 'Large', 31)).toBeNull()
    s().togglePause('momo-point')
    expect(s().placeOrder('momo-steam', 'Large')).toBeNull()
  })
})
