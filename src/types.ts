export type SizeLabel = 'Regular' | 'Large'
export type Appetite = 'Light' | 'Regular' | 'Filling'
export type SlotStatus = 'OPEN' | 'LOCKED' | 'READY' | 'AT_PICKUP' | 'CLOSED'
export type OrderStatus = 'PLACED' | 'BATCH_LOCKED' | 'PICKED_UP' | 'AT_PICKUP' | 'COLLECTED' | 'RATED'
export type PortionAnswer = 'YES' | 'LESS'

export interface Hostel { id: string; name: string; letter: string; pickupPoint: string }
export interface Restaurant {
  id: string; name: string; cuisine: string; distanceKm: number
  accuracyYes: number; accuracyTotal: number; source: 'sample' | 'swiggy-mcp'
}
export interface ItemSize {
  label: SizeLabel; campusPrice: number; normalPrice: number; portionFacts: string; appetite: Appetite
}
export interface MenuItem {
  id: string; restaurantId: string; name: string; isVeg: boolean; cuisine: string
  sizes: ItemSize[]; capacityPerSlot: number
}
/** Static slot definition from seed.json. Live status is in the store. Times are "HH:MM". */
export interface Slot {
  id: string; hostelId: string; name: 'Lunch' | 'Dinner'
  cutoff: string; readyBy: string; pickupStart: string; pickupEnd: string
  restaurantIds: string[]
  /** Order count for slots outside the demo; only used in the Operations chart. */
  backgroundOrders: number
}
export interface CartLine { itemId: string; size: SizeLabel; qty: number }
/** lockedItemPrice is the unit price fixed at payment. Never recalculate. */
export interface OrderLine extends CartLine { lockedItemPrice: number }
export interface Order {
  id: string; slotId: string; studentName: string; isDemoUser: boolean
  /** One or more dishes, all from the same restaurant. */
  lines: OrderLine[]
  dropFee: number; platformFee: number; total: number
  status: OrderStatus; pickupCode: string | null; portionCheck: PortionAnswer | null
  /** Demo-clock minutes since midnight. */
  createdAt: number
}
export interface SeedOrder { studentName: string; itemId: string; size: SizeLabel }
export interface Seed {
  campus: { id: string; name: string; hostels: Hostel[] }
  demo: { studentName: string; hostelId: string; slotId: string; restaurantId: string; startTime: string; pickupNumber: number }
  restaurants: Restaurant[]; items: MenuItem[]; slots: Slot[]
  preloadedOrders: SeedOrder[]; extraOrders: SeedOrder[]
}
export interface Config {
  riderCostPerRun: number; riderCostSingle: number
  commissionNormal: number; commissionCampus: number
  dropFee: number; platformFeeCampus: number; platformFeeNormal: number; deliveryFeeNormal: number
}
