import { useState } from 'react'
import { DishArt } from '../../components/DishArt'
import { SourceBadge } from '../../components/ui'
import { getHostel, getItem, getRestaurant, getSlot, seed } from '../../data'
import { formatLeft, formatTime, toMinutes } from '../../store/clock'
import { accuracyLabel, cartRestaurant, platesOrdered, useStore } from '../../store/useStore'
import type { SizeLabel } from '../../types'

export default function BatchConsole({ initialId }: { initialId: string }) {
  const [id, setId] = useState(initialId)
  const { clock, orders, slotStatus, accuracy, readyRestaurants, pausedRestaurants, markReady, togglePause } = useStore()
  const restaurant = getRestaurant(id)
  const slot = getSlot(seed.demo.slotId)
  const status = slotStatus[slot.id]
  const mine = orders.filter((o) => o.slotId === slot.id && cartRestaurant(o.lines) === id)
  const plates = (itemId: string, size?: SizeLabel) => platesOrdered(orders, slot.id, itemId, size)
  const dishes = seed.items.filter((i) => i.restaurantId === id)
  const total = dishes.reduce((n, d) => n + plates(d.id), 0)
  const tickets = mine.slice(-4).reverse()
  const checks = mine.filter((o) => o.portionCheck)
  const paused = pausedRestaurants.includes(id)
  const score = accuracy[id]
  const summary = dishes.filter((d) => plates(d.id)).map((d) => `${plates(d.id)} ${d.name}`).join(', ')

  const orderCount = `${mine.length} ${mine.length === 1 ? 'order' : 'orders'}`
  const strip = {
    OPEN: [`${formatLeft(toMinutes(slot.cutoff) - clock)} to cutoff`, paused ? 'New orders are paused. Orders already placed stay in the batch.' : `Taking orders until ${formatTime(slot.cutoff)}. Cook nothing yet.`],
    LOCKED: [`Final batch: ${orderCount}`, `${summary || 'Nothing to cook'}. Ready by ${formatTime(slot.readyBy)}.`],
    READY: ['Batch picked up', 'One rider has the whole batch.'],
    AT_PICKUP: [`Batch at ${getHostel(slot.hostelId).pickupPoint}`, 'Students are collecting now.'],
    CLOSED: ['Batch finished', 'Pickup has ended.'],
  }[status]

  return (
    <section aria-label="Restaurant batch console" className="overflow-hidden rounded-3xl bg-white shadow-[0_8px_28px_-10px_rgba(31,33,41,.18)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-5 pb-4 sm:px-6">
        <div>
          <h1 className="font-extrabold tracking-tight text-[28px] leading-none">{restaurant.name}</h1>
          <p className="text-sm text-muted">{slot.name} batch for {getHostel(slot.hostelId).name}</p>
          <SourceBadge source={restaurant.source} />
        </div>
        <label className="text-sm text-muted">Kitchen{' '}
          <select value={id} onChange={(e) => setId(e.target.value)} className="ml-1 rounded-lg border border-line bg-white px-2.5 py-1.5 font-semibold text-ink">
            {seed.restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
      </div>

      <div key={status} role="status" className={`wipe flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 text-white transition-colors duration-500 ${status === 'LOCKED' ? 'bg-brand' : status === 'OPEN' ? 'bg-ink' : 'bg-leaf'}`}>
        <div className="max-w-[62ch]">
          <p className="font-extrabold tracking-tight text-2xl leading-tight sm:text-4xl">{strip[0]}</p>
          <p className={`pt-1.5 text-[15px] `}>{strip[1]}</p>
        </div>
        {status === 'LOCKED' && <button onClick={() => markReady(slot.id, id)} className="rounded-xl bg-white px-6 py-3.5 text-base font-bold text-brand transition-transform hover:bg-brand-soft active:scale-[.97]">Mark batch ready</button>}
        {status === 'OPEN' && <button onClick={() => togglePause(id)} aria-pressed={paused} className="rounded-xl border border-white/60 px-4 py-2.5 text-sm font-semibold hover:bg-white/15">{paused ? 'Resume new orders' : 'Pause new orders'}</button>}
        {readyRestaurants.includes(id) && <span className="text-sm font-semibold">✓ You marked this ready</span>}
      </div>

      {tickets.length > 0 && (
        <div className="px-4 pt-4 sm:px-6">
          <h2 className="text-sm text-muted">Latest orders</h2>
          <ul className="grid grid-flow-col auto-cols-[minmax(124px,1fr)] gap-2.5 overflow-x-auto pt-2 [scrollbar-width:none]">
            {tickets.map((o) => (
              <li key={o.id} className={`torn px-3 pt-2 pb-3.5 text-ink ${o.id.startsWith('seed') ? 'bg-mist' : 'drop bg-peach'}`}>
                <p className="font-extrabold tracking-tight text-base leading-tight">{o.studentName}</p>
                {o.lines.map((l) => (
                  <p key={l.itemId + l.size} className="pb-0.5 text-[13px] leading-tight">{l.qty > 1 && `${l.qty} × `}{getItem(l.itemId).name}, <b>{l.size}</b></p>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div key={id} className="rise grid gap-x-8 px-4 pb-6 sm:px-6 xl:grid-cols-[minmax(0,1fr)_220px]">
        <table className="w-full border-collapse">
          <caption className="sr-only">Plates to cook, by dish and size</caption>
          <thead><tr className="text-sm text-muted">
            <th className="py-3 text-left font-medium">Dish</th><th className="w-14 font-medium sm:w-20 md:w-14 lg:w-20">Regular</th><th className="w-14 font-medium sm:w-20 md:w-14 lg:w-20">Large</th><th className="w-14 font-medium sm:w-20 md:w-14 lg:w-20">Plates</th>
          </tr></thead>
          <tbody>
            {dishes.map((d) => (
              <tr key={d.id} className="border-t border-line">
                <th scope="row" className="py-1.5 text-left text-base leading-tight lg:text-[17px] xl:text-xl font-semibold"><span className="flex items-center gap-3"><DishArt item={d} size="Regular" className="hidden w-12 shrink-0 sm:block md:hidden lg:block xl:w-[72px]" />{d.name}</span></th>
                {(['Regular', 'Large'] as const).map((size) => (
                  <td key={size} className="text-center font-semibold text-lg text-muted">{d.sizes.some((s) => s.label === size) ? plates(d.id, size) : '–'}</td>
                ))}
                <td className="text-center"><Count key={id} value={plates(d.id)} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr className="border-t-2 border-ink">
            <th scope="row" colSpan={3} className="py-3 text-left font-semibold">Total from {orderCount}</th>
            <td className="text-center"><Count key={id} value={total} /></td>
          </tr></tfoot>
        </table>

        <div className="border-t border-line pt-4 xl:border-t-0 xl:pt-3">
          <h2 className="text-sm text-muted">Portion accuracy</h2>
          <p className="font-extrabold tracking-tight text-5xl leading-none"><span key={score.total} className={checks.length ? 'bump px-1' : ''}>{accuracyLabel(score)}</span></p>
          <p className="pt-1.5 text-sm text-muted">{score.yes} of {score.total} students said the meal was as described</p>
          <h2 className="pt-4 text-sm text-muted">Tonight’s checks</h2>
          {checks.length ? <ul className="pt-1 text-[15px]">{checks.map((o) => <li key={o.id}>{o.studentName}: <b className={o.portionCheck === 'YES' ? '' : 'text-brand'}>{o.portionCheck === 'YES' ? 'as described' : 'less than shown'}</b></li>)}</ul>
            : <p className="pt-1 text-[15px]">None yet</p>}
        </div>
      </div>
    </section>
  )
}

/** Highlights when the value changes, but not on first load. */
function Count({ value }: { value: number }) {
  const [first] = useState(value)
  const [changed, setChanged] = useState(false)
  if (!changed && value !== first) setChanged(true)
  return <span key={value} className={`${changed ? 'bump ' : ''}inline-block min-w-10 px-1 font-extrabold tracking-tight sm:min-w-12 sm:px-2 text-[28px] leading-tight`}>{value}</span>
}
