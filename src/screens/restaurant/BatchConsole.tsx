import { useState } from 'react'
import { SourceBadge } from '../../components/ui'
import { getHostel, getItem, getRestaurant, getSlot, seed } from '../../data'
import { formatLeft, formatTime, toMinutes } from '../../store/clock'
import { accuracyLabel, useStore } from '../../store/useStore'
import type { SizeLabel } from '../../types'

export default function BatchConsole({ initialId }: { initialId: string }) {
  const [id, setId] = useState(initialId)
  const { clock, orders, slotStatus, accuracy, readyRestaurants, pausedRestaurants, markReady, togglePause } = useStore()
  const restaurant = getRestaurant(id)
  const slot = getSlot(seed.demo.slotId)
  const status = slotStatus[slot.id]
  const mine = orders.filter((o) => o.slotId === slot.id && getItem(o.itemId).restaurantId === id)
  const plates = (itemId: string, size?: SizeLabel) =>
    mine.reduce((n, o) => n + (o.itemId === itemId && (!size || o.size === size) ? o.qty : 0), 0)
  const dishes = seed.items.filter((i) => i.restaurantId === id)
  const total = dishes.reduce((n, d) => n + plates(d.id), 0)
  const checks = mine.filter((o) => o.portionCheck)
  const paused = pausedRestaurants.includes(id)
  const score = accuracy[id]
  const summary = dishes.filter((d) => plates(d.id)).map((d) => `${plates(d.id)} ${d.name}`).join(', ')

  const strip = {
    OPEN: [`${formatLeft(toMinutes(slot.cutoff) - clock)} to cutoff`, `Taking orders until ${formatTime(slot.cutoff)}. Cook nothing yet.`],
    LOCKED: [`Final batch: ${mine.length} orders`, `${summary || 'Nothing to cook'}. Ready by ${formatTime(slot.readyBy)}.`],
    READY: ['Batch picked up', 'One rider has the whole batch.'],
    AT_PICKUP: [`Batch at ${getHostel(slot.hostelId).pickupPoint}`, 'Students are collecting now.'],
    CLOSED: ['Batch finished', 'Pickup has ended.'],
  }[status]

  return (
    <section aria-label="Restaurant batch console" className="overflow-hidden rounded-2xl bg-kitchen text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5 pb-4">
        <div>
          <h1 className="text-2xl font-bold">{restaurant.name}</h1>
          <p className="text-sm text-steam">{slot.name} batch for {getHostel(slot.hostelId).name}</p>
          <SourceBadge source={restaurant.source} />
        </div>
        <label className="text-sm text-steam">Kitchen{' '}
          <select value={id} onChange={(e) => setId(e.target.value)} className="ml-1 rounded-lg border border-kitchen-line bg-kitchen-2 px-2.5 py-1.5 text-white">
            {seed.restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
      </div>

      <div role="status" className={`flex flex-wrap items-center justify-between gap-4 px-6 py-4 ${status === 'LOCKED' ? 'bg-turmeric text-ink' : 'bg-kitchen-2'}`}>
        <div className="max-w-[62ch]">
          <p className="font-ticket text-4xl leading-none font-semibold">{strip[0]}</p>
          <p className={`pt-1.5 text-[15px] ${status === 'LOCKED' ? '' : 'text-steam'}`}>{strip[1]}</p>
        </div>
        {status === 'LOCKED' && <button onClick={() => markReady(slot.id, id)} className="rounded-xl bg-ink px-6 py-3.5 text-base font-semibold text-white hover:bg-black">Mark batch ready</button>}
        {status === 'OPEN' && <button onClick={() => togglePause(id)} aria-pressed={paused} className="rounded-xl border border-kitchen-line px-4 py-2.5 text-sm hover:border-white">{paused ? 'Resume new orders' : 'Pause new orders'}</button>}
        {readyRestaurants.includes(id) && <span className="text-sm font-semibold text-turmeric">✓ You marked this ready</span>}
      </div>

      <div className="grid gap-x-8 px-6 pb-6 xl:grid-cols-[minmax(0,1fr)_220px]">
        <table className="w-full border-collapse">
          <caption className="sr-only">Plates to cook, by dish and size</caption>
          <thead><tr className="text-sm text-steam">
            <th className="py-3 text-left font-medium">Dish</th><th className="w-20 font-medium">Regular</th><th className="w-20 font-medium">Large</th><th className="w-20 font-medium">Plates</th>
          </tr></thead>
          <tbody>
            {dishes.map((d) => (
              <tr key={d.id} className="border-t border-kitchen-line">
                <th scope="row" className="py-3 text-left text-[17px] font-semibold">{d.name}</th>
                {(['Regular', 'Large'] as const).map((size) => (
                  <td key={size} className="text-center font-ticket text-2xl text-steam">{d.sizes.some((s) => s.label === size) ? plates(d.id, size) : '–'}</td>
                ))}
                <td className="text-center"><Count key={id} value={plates(d.id)} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr className="border-t-2 border-steam">
            <th scope="row" colSpan={3} className="py-3 text-left font-semibold">Total from {mine.length} orders</th>
            <td className="text-center"><Count key={id} value={total} /></td>
          </tr></tfoot>
        </table>

        <div className="border-t border-kitchen-line pt-4 xl:border-t-0 xl:pt-3">
          <h2 className="text-sm text-steam">Portion accuracy</h2>
          <p className="font-ticket text-6xl leading-none font-semibold"><span key={score.total} className={checks.length ? 'bump px-1' : ''}>{accuracyLabel(score)}</span></p>
          <p className="pt-1.5 text-sm text-steam">{score.yes} of {score.total} students said the meal was as described</p>
          <h2 className="pt-4 text-sm text-steam">Tonight’s checks</h2>
          {checks.length ? <ul className="pt-1 text-[15px]">{checks.map((o) => <li key={o.id}>{o.studentName}: <b className={o.portionCheck === 'YES' ? '' : 'text-turmeric'}>{o.portionCheck === 'YES' ? 'as described' : 'less than shown'}</b></li>)}</ul>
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
  return <span key={value} className={`${changed ? 'bump ' : ''}inline-block min-w-12 px-2 font-ticket text-4xl leading-tight font-semibold`}>{value}</span>
}
