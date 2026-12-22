import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { config, getHostel, getItem, getSize, getSlot, seed } from '../data'
import type { Order, OrderStatus, PortionAnswer, SizeLabel, SlotStatus } from '../types'
import { toMinutes } from './clock'

export type StudentScreen = 'home' | 'menu' | 'checkout' | 'status' | 'check'
export interface StudentView { screen: StudentScreen; slotId: string; itemId: string | null; size: SizeLabel; qty: number }

/** Everything that changes during a demo. Menus and prices stay in seed.json. */
export interface DemoState {
  clock: number
  slotStatus: Record<string, SlotStatus>
  orders: Order[]
  accuracy: Record<string, { yes: number; total: number }>
  readyRestaurants: string[]
  pausedRestaurants: string[]
  extraIndex: number
  view: StudentView
}
interface Actions {
  placeOrder: (itemId: string, size: SizeLabel, qty?: number) => string | null
  addFakeOrders: (n: number) => void
  setClock: (time: number) => void
  lockSlot: (slotId: string) => void
  markReady: (slotId: string, restaurantId: string) => void
  arriveAtPickup: (slotId: string) => void
  collect: (orderId: string) => void
  ratePortion: (orderId: string, answer: PortionAnswer) => void
  togglePause: (restaurantId: string) => void
  setView: (view: Partial<StudentView>) => void
  resetDemo: () => void
}

const buildOrder = (
  id: string, slotId: string, studentName: string, itemId: string, size: SizeLabel, qty: number, createdAt: number, isDemoUser = false,
): Order => {
  const price = getSize(itemId, size).campusPrice
  return {
    id, slotId, studentName, isDemoUser, itemId, size, qty,
    lockedItemPrice: price, dropFee: config.dropFee, platformFee: config.platformFeeCampus,
    total: price * qty + config.dropFee + config.platformFeeCampus,
    status: 'PLACED', pickupCode: null, portionCheck: null, createdAt,
  }
}

const move = (orders: Order[], slotId: string, from: OrderStatus, to: OrderStatus) =>
  orders.map((o) => (o.slotId === slotId && o.status === from ? { ...o, status: to } : o))

/** The demo student gets the number from seed.json (B-47); everyone else counts up from 10. */
const assignCodes = (orders: Order[], slotId: string) => {
  const letter = getHostel(getSlot(slotId).hostelId).letter
  const reserved = seed.demo.pickupNumber
  let next = 10
  let reservedUsed = false
  return orders.map((o) => {
    if (o.slotId !== slotId) return o
    if (o.isDemoUser && !reservedUsed) {
      reservedUsed = true
      return { ...o, pickupCode: `${letter}-${reserved}` }
    }
    if (next === reserved) next++
    return { ...o, pickupCode: `${letter}-${next++}` }
  })
}

type Core = Pick<DemoState, 'slotStatus' | 'orders'>
const withStatus = (s: Core, slotId: string, status: SlotStatus, orders: Order[]): Core => ({
  slotStatus: { ...s.slotStatus, [slotId]: status }, orders,
})

/* Slot transitions. Each one runs the step before it if needed, so no order ever skips a status. */
const lock = (s: Core, id: string): Core =>
  s.slotStatus[id] !== 'OPEN' ? s : withStatus(s, id, 'LOCKED', assignCodes(move(s.orders, id, 'PLACED', 'BATCH_LOCKED'), id))
const ready = (s: Core, id: string): Core => {
  const l = lock(s, id)
  return l.slotStatus[id] !== 'LOCKED' ? l : withStatus(l, id, 'READY', move(l.orders, id, 'BATCH_LOCKED', 'PICKED_UP'))
}
const arrive = (s: Core, id: string): Core => {
  const r = ready(s, id)
  return r.slotStatus[id] !== 'READY' ? r : withStatus(r, id, 'AT_PICKUP', move(r.orders, id, 'PICKED_UP', 'AT_PICKUP'))
}
const close = (s: Core, id: string): Core => {
  const a = arrive(s, id)
  return a.slotStatus[id] !== 'AT_PICKUP' ? a : withStatus(a, id, 'CLOSED', a.orders)
}

const advance = (s: Core, time: number): Core =>
  seed.slots.reduce((acc, slot) => {
    if (time >= toMinutes(slot.pickupEnd)) return close(acc, slot.id)
    if (time >= toMinutes(slot.pickupStart)) return arrive(acc, slot.id)
    if (time >= toMinutes(slot.cutoff)) return lock(acc, slot.id)
    return acc
  }, s)

export const initialState = (): DemoState => {
  const clock = toMinutes(seed.demo.startTime)
  const core = advance({
    slotStatus: Object.fromEntries(seed.slots.map((s) => [s.id, 'OPEN' as SlotStatus])),
    orders: seed.preloadedOrders.map((o, i) =>
      buildOrder(`seed-${i + 1}`, seed.demo.slotId, o.studentName, o.itemId, o.size, 1, clock - 60 + i * 2)),
  }, clock)
  return {
    ...core, clock,
    accuracy: Object.fromEntries(seed.restaurants.map((r) => [r.id, { yes: r.accuracyYes, total: r.accuracyTotal }])),
    readyRestaurants: [], pausedRestaurants: [], extraIndex: 0,
    view: { screen: 'home', slotId: seed.demo.slotId, itemId: null, size: 'Regular', qty: 1 },
  }
}

export const platesOrdered = (orders: Order[], slotId: string, itemId: string) =>
  orders.reduce((n, o) => n + (o.slotId === slotId && o.itemId === itemId ? o.qty : 0), 0)

export type Block = 'closed' | 'soldOut' | 'paused' | null
/** Why an item can't be ordered right now, or null when it can. */
export const orderBlock = (s: DemoState, slotId: string, itemId: string, qty = 1): Block => {
  const item = getItem(itemId)
  if (s.slotStatus[slotId] !== 'OPEN') return 'closed'
  if (s.pausedRestaurants.includes(item.restaurantId)) return 'paused'
  if (platesOrdered(s.orders, slotId, itemId) + qty > item.capacityPerSlot) return 'soldOut'
  return null
}

const STORAGE_KEY = 'campus-mode-demo-v1'

export const useStore = create<DemoState & Actions>()(
  persist(
    (set, get) => {
      /** Moves the clock forward (never back) and applies every status change on the way. */
      const forwardTo = (s: DemoState, time: number) => {
        const clock = Math.max(s.clock, time)
        return { clock, ...advance(s, clock) }
      }
      return {
        ...initialState(),

        placeOrder: (itemId, size, qty = 1) => {
          const s = get()
          const slotId = s.view.slotId
          if (qty < 1 || orderBlock(s, slotId, itemId, qty)) return null
          const id = `demo-${s.orders.length + 1}`
          set({ orders: [...s.orders, buildOrder(id, slotId, seed.demo.studentName, itemId, size, qty, s.clock, true)] })
          return id
        },
        addFakeOrders: (n) => {
          for (let i = 0; i < n; i++) {
            const s = get()
            const next = seed.extraOrders[s.extraIndex % seed.extraOrders.length]
            const extraIndex = s.extraIndex + 1
            if (orderBlock(s, seed.demo.slotId, next.itemId)) { set({ extraIndex }); continue }
            set({
              extraIndex,
              orders: [...s.orders, buildOrder(`extra-${extraIndex}`, seed.demo.slotId, next.studentName, next.itemId, next.size, 1, s.clock)],
            })
          }
        },
        setClock: (time) => set((s) => forwardTo(s, time)),
        lockSlot: (slotId) => set((s) => lock(s, slotId)),
        markReady: (slotId, restaurantId) =>
          set((s) => {
            if (s.slotStatus[slotId] !== 'LOCKED') return s
            // The story has the kitchen finishing 5 minutes before its ready-by time.
            const clock = Math.max(s.clock, toMinutes(getSlot(slotId).readyBy) - 5)
            return { ...ready(s, slotId), clock, readyRestaurants: [...s.readyRestaurants, restaurantId] }
          }),
        arriveAtPickup: (slotId) => set((s) => arrive(s, slotId)),
        collect: (orderId) =>
          set((s) => ({
            orders: s.orders.map((o) => (o.id === orderId && o.status === 'AT_PICKUP' ? { ...o, status: 'COLLECTED' } : o)),
          })),
        ratePortion: (orderId, answer) =>
          set((s) => {
            const order = s.orders.find((o) => o.id === orderId)
            if (order?.status !== 'COLLECTED') return s
            const rid = getItem(order.itemId).restaurantId
            const { yes, total } = s.accuracy[rid]
            return {
              orders: s.orders.map((o) => (o.id === orderId ? { ...o, status: 'RATED', portionCheck: answer } : o)),
              accuracy: { ...s.accuracy, [rid]: { yes: yes + (answer === 'YES' ? 1 : 0), total: total + 1 } },
            }
          }),
        togglePause: (rid) =>
          set((s) => ({
            pausedRestaurants: s.pausedRestaurants.includes(rid)
              ? s.pausedRestaurants.filter((r) => r !== rid) : [...s.pausedRestaurants, rid],
          })),
        setView: (view) => set((s) => ({ view: { ...s.view, ...view } })),
        resetDemo: () => set(initialState()),
      }
    },
    { name: STORAGE_KEY, storage: createJSONStorage(() => localStorage) },
  ),
)

// Keeps separate browser windows (student in one, restaurant in another) in step.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === STORAGE_KEY) void useStore.persist.rehydrate() })
}

/** "94%", or "New" until there are 5 checks. */
export const accuracyLabel = (a: { yes: number; total: number }) =>
  a.total < 5 ? 'New' : `${Math.round((a.yes / a.total) * 100)}%`
export const latestDemoOrder = (orders: Order[]) => orders.findLast((o) => o.isDemoUser)
