import type { Config, ItemSize, MenuItem, Restaurant, Seed, SizeLabel, Slot } from '../types'
import configJson from './config.json'
import seedJson from './seed.json'

export const config: Config = configJson
export const seed = seedJson as Seed

const must = <T,>(value: T | undefined, what: string): T => {
  if (!value) throw new Error(`Unknown ${what} in seed data`)
  return value
}
export const getItem = (id: string): MenuItem => must(seed.items.find((i) => i.id === id), `item ${id}`)
export const getSize = (id: string, size: SizeLabel): ItemSize =>
  must(getItem(id).sizes.find((s) => s.label === size), `size ${size} of ${id}`)
export const getRestaurant = (id: string): Restaurant =>
  must(seed.restaurants.find((r) => r.id === id), `restaurant ${id}`)
export const getSlot = (id: string): Slot => must(seed.slots.find((s) => s.id === id), `slot ${id}`)
export const getHostel = (id: string) => must(seed.campus.hostels.find((h) => h.id === id), `hostel ${id}`)
