import { useState } from 'react'
import { PortionFacts, SourceBadge, VegMark, rupees } from '../../components/ui'
import { getRestaurant, seed } from '../../data'
import { accuracyLabel, orderBlock, useStore } from '../../store/useStore'
import type { MenuItem, SizeLabel } from '../../types'
import { TopBar, useClosedMessage } from './shared'

const cuisines = ['All', ...new Set(seed.items.map((i) => i.cuisine))]

function ItemCard({ item }: { item: MenuItem }) {
  const state = useStore()
  const [size, setSize] = useState<SizeLabel>(item.sizes[0].label)
  const chosen = item.sizes.find((s) => s.label === size)!
  const restaurant = getRestaurant(item.restaurantId)
  const accuracy = accuracyLabel(state.accuracy[restaurant.id])
  const block = orderBlock(state, state.view.slotId, item.id)
  return (
    <li className="border-b border-line py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[17px] leading-snug font-semibold"><VegMark isVeg={item.isVeg} />{item.name}</h2>
          <p className="pt-0.5 text-sm text-muted">{restaurant.name}</p>
          <SourceBadge source={restaurant.source} />
        </div>
        <p className="font-ticket text-3xl leading-none font-semibold">{rupees(chosen.campusPrice)}</p>
      </div>
      <div className="pt-2.5"><PortionFacts facts={chosen.portionFacts} /></div>
      <p className="pt-2 text-sm"><b>{chosen.appetite}</b><span className="text-muted"> · </span>
        <span className="font-semibold text-leaf">{accuracy === 'New' ? 'New, not rated yet' : `${accuracy} as described`}</span></p>
      <div className="flex items-center justify-between pt-3">
        {item.sizes.length > 1 ? (
          <div role="group" aria-label={`Size of ${item.name}`} className="flex rounded-lg bg-mist p-0.5 text-sm">
            {item.sizes.map((s) => (
              <button key={s.label} aria-pressed={s.label === size} onClick={() => setSize(s.label)}
                className={`rounded-md px-3 py-1.5 ${s.label === size ? 'bg-white font-semibold' : 'text-muted'}`}>{s.label}</button>
            ))}
          </div>
        ) : <span className="text-sm text-muted">One size</span>}
        <button disabled={!!block} aria-label={`Add ${item.name}, ${size}`}
          onClick={() => state.setView({ screen: 'checkout', itemId: item.id, size, qty: 1 })}
          className="rounded-lg bg-brand px-6 py-2 font-semibold text-white hover:bg-[#b03a00] disabled:bg-mist disabled:px-3 disabled:text-sm disabled:text-muted">
          {block === 'soldOut' ? 'Sold out for this batch' : block === 'paused' ? 'Not taking orders' : block ? 'Closed' : 'Add'}
        </button>
      </div>
    </li>
  )
}

export default function Menu() {
  const slotId = useStore((s) => s.view.slotId)
  const [cuisine, setCuisine] = useState('All')
  const closed = useClosedMessage(slotId)
  return (
    <>
      <TopBar title="Campus Plate" back="home" />
      <div role="group" aria-label="Filter by cuisine" className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-line px-4 py-2.5 [scrollbar-width:none]">
        {cuisines.map((c) => (
          <button key={c} aria-pressed={c === cuisine} onClick={() => setCuisine(c)}
            className={`shrink-0 rounded-full border px-3 py-1 text-sm ${c === cuisine ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{c}</button>
        ))}
      </div>
      {closed && <p role="status" className="bg-turmeric/30 px-4 py-2.5 text-sm font-semibold">{closed}</p>}
      <ul className="flex-1 overflow-y-auto px-4">
        {seed.items.filter((i) => cuisine === 'All' || i.cuisine === cuisine).map((i) => <ItemCard key={i.id} item={i} />)}
      </ul>
    </>
  )
}
