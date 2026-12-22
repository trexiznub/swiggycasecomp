import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { config, getHostel, getItem, getSize, getSlot, seed } from '../data'
import { campusTotal, itemsValue } from '../lib/economics'
import type { CartLine, Order, OrderStatus, PortionAnswer, SizeLabel, SlotStatus } from '../types'
import { toMinutes } from './clock'

export type StudentScreen = 'home' | 'menu' | 'checkout' | 'status' | 'check'
export interface StudentView { screen: StudentScreen; slotId: string; orderId: string | null; cuisine: string }

/** Everything that changes during a demo. Menus and prices stay in seed.json. */
export interface DemoState {
  clock: number
  slotStatus: Record<string, SlotStatus>
  orders: Order[]
  accuracy: Record<string, { yes: number; total: number }>
  readyRestaurants: string[]
  pausedRestaurants: string[]
  extraIndex: number
  /** Dishes picked but not paid for. All from one restaurant, because each kitchen packs its own batch. */
  cart: CartLine[]
  view: StudentView
  /** Goes up on every reset, so screens can drop their own local choices too. */
  run: number
}
interface Actions {
  /** Sets how many of a dish are in the cart; 0 removes it. A dish from another restaurant starts a new cart. */
  setCartQty: (itemId: string, size: SizeLabel, qty: number) => void
  /** Pays for the cart and empties it. Returns the order id, or null if it can't be ordered. */
  placeOrder: () => string | null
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
  id: string, slotId: string, studentName: string, cart: CartLine[], createdAt: number, isDemoUser = false,
): Order => {
  const lines = cart.map((l) => ({ ...l, lockedItemPrice: getSize(l.itemId, l.size).campusPrice }))
  return {
    id, slotId, studentName, isDemoUser, lines,
    dropFee: config.dropFee, platformFee: config.platformFeeCampus,
    total: campusTotal(itemsValue(lines), config),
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
      buildOrder(`seed-${i + 1}`, seed.demo.slotId, o.studentName, [{ itemId: o.itemId, size: o.size, qty: 1 }], clock - 60 + i * 2)),
  }, clock)
  return {
    ...core, clock,
    accuracy: Object.fromEntries(seed.restaurants.map((r) => [r.id, { yes: r.accuracyYes, total: r.accuracyTotal }])),
    readyRestaurants: [], pausedRestaurants: [], extraIndex: 0, cart: [],
    view: { screen: 'home', slotId: seed.demo.slotId, orderId: null, cuisine: 'All' }, run: 0,
  }
}

/** Plates of one dish, in one size or in all sizes. */
export const plateCount = (lines: CartLine[], itemId: string, size?: SizeLabel) =>
  lines.reduce((n, l) => n + (l.itemId === itemId && (!size || l.size === size) ? l.qty : 0), 0)
export const platesOrdered = (orders: Order[], slotId: string, itemId: string, size?: SizeLabel) =>
  orders.reduce((n, o) => n + (o.slotId === slotId ? plateCount(o.lines, itemId, size) : 0), 0)
export const cartRestaurant = (lines: CartLine[]) => (lines.length ? getItem(lines[0].itemId).restaurantId : null)

export type Block = 'closed' | 'soldOut' | 'paused' | null
/** Why an item can't be ordered right now, or null when it can. */
export const orderBlock = (s: DemoState, slotId: string, itemId: string, qty = 1): Block => {
  const item = getItem(itemId)
  if (s.slotStatus[slotId] !== 'OPEN') return 'closed'
  if (s.pausedRestaurants.includes(item.restaurantId)) return 'paused'
  if (platesOrdered(s.orders, slotId, itemId) + qty > item.capacityPerSlot) return 'soldOut'
  return null
}

/** Why the cart can't be paid for right now, or null when it can. */
export const cartBlock = (s: DemoState): Block =>
  s.cart.map((l) => orderBlock(s, s.view.slotId, l.itemId, plateCount(s.cart, l.itemId))).find(Boolean) ?? null

const STORAGE_KEY = 'campus-mode-demo-v4'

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

        setCartQty: (itemId, size, qty) =>
          set((s) => {
            const cart = cartRestaurant(s.cart) === getItem(itemId).restaurantId ? s.cart : []
            const same = (l: CartLine) => l.itemId === itemId && l.size === size
            if (qty < 1) return { cart: s.cart.filter((l) => !same(l)) }
            return { cart: cart.some(same) ? cart.map((l) => (same(l) ? { ...l, qty } : l)) : [...cart, { itemId, size, qty }] }
          }),
        placeOrder: () => {
          const s = get()
          if (!s.cart.length || cartBlock(s)) return null
          const id = `demo-${s.orders.length + 1}`
          set({ cart: [], view: { ...s.view, orderId: id }, orders: [...s.orders, buildOrder(id, s.view.slotId, seed.demo.studentName, s.cart, s.clock, true)] })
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
              orders: [...s.orders, buildOrder(`extra-${extraIndex}`, seed.demo.slotId, next.studentName, [{ itemId: next.itemId, size: next.size, qty: 1 }], s.clock)],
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
            const rid = getItem(order.lines[0].itemId).restaurantId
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
        resetDemo: () => set((s) => ({ ...initialState(), run: s.run + 1 })),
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
/** The order the student is looking at: the one they opened, or their latest. */
export const openOrder = ({ orders, view }: Pick<DemoState, 'orders' | 'view'>) =>
  orders.find((o) => o.id === view.orderId) ?? orders.findLast((o) => o.isDemoUser)
