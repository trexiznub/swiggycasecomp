import { useEffect, useRef, useState } from 'react'
import { DishArt } from '../../components/DishArt'
import DishPhoto from '../../components/DishPhoto'
import { PortionFacts, SourceBadge, VegMark, rupees } from '../../components/ui'
import { getItem, getRestaurant, getSize, seed } from '../../data'
import { accuracyLabel, cartRestaurant, orderBlock, plateCount, useStore } from '../../store/useStore'
import type { MenuItem, SizeLabel } from '../../types'
import { Stepper, TopBar, useClosedMessage } from './shared'

const cuisines = ['All', ...new Set(seed.items.map((i) => i.cuisine))]

interface Pick { item: MenuItem; size: SizeLabel }

function ItemCard({ item, onSwitch }: { item: MenuItem; onSwitch: (pick: Pick) => void }) {
  const state = useStore()
  const [size, setSize] = useState<SizeLabel>(state.cart.find((l) => l.itemId === item.id)?.size ?? item.sizes[0].label)
  const chosen = item.sizes.find((s) => s.label === size)!
  const restaurant = getRestaurant(item.restaurantId)
  const accuracy = accuracyLabel(state.accuracy[restaurant.id])
  const { cart, setCartQty } = state
  const qty = plateCount(cart, item.id, size)
  const block = orderBlock(state, state.view.slotId, item.id, plateCount(cart, item.id) + 1)
  // Add and the stepper swap places; keep keyboard focus on whichever is showing.
  const controls = useRef<HTMLDivElement>(null)
  const inCart = qty > 0
  const before = useRef(inCart)
  useEffect(() => {
    if (before.current !== inCart && document.activeElement === document.body) controls.current?.querySelector<HTMLElement>(':scope > :last-child button:last-child, :scope > button')?.focus({ preventScroll: true })
    before.current = inCart
  }, [inCart])
  const add = () => {
    if (cart.length && cartRestaurant(cart) !== item.restaurantId) onSwitch({ item, size })
    else setCartQty(item.id, size, 1)
  }
  return (
    <li className="rise border-b border-line py-4">
      <div className="flex items-center gap-3.5">
        <DishPhoto item={item} size={size} className="size-[112px] shrink-0 rounded-2xl" />
        <div>
          <h2 className="text-[18px] leading-tight font-bold"><span className="mr-2 inline-flex align-middle"><VegMark isVeg={item.isVeg} /></span>{item.name}</h2>
          <p className="pt-0.5 text-sm text-muted">{restaurant.name}</p>
          <SourceBadge source={restaurant.source} />
          <p className="pt-2 font-ticket text-[40px] leading-none font-bold">{rupees(chosen.campusPrice)}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 pt-3">
        <DishArt key={size} item={item} size={size} className="pop w-16 shrink-0" />
        <div className="min-w-0 flex-1"><PortionFacts facts={chosen.portionFacts} />
      <p className="pt-1.5 text-sm"><b>{chosen.appetite}</b><span className="text-muted"> · </span>
        <span className="font-semibold text-leaf">{accuracy === 'New' ? 'New, not rated yet' : `${accuracy} as described`}</span></p></div>
      </div>
      <div ref={controls} className="flex items-center justify-between pt-3">
        {item.sizes.length > 1 ? (
          <div role="group" aria-label={`Size of ${item.name}`} className="flex rounded-lg bg-mist p-0.5 text-sm">
            {item.sizes.map((s) => (
              <button key={s.label} aria-pressed={s.label === size} onClick={() => setSize(s.label)}
                className={`rounded-md px-3 py-1.5 ${s.label === size ? 'bg-white font-semibold' : 'text-muted'}`}>{s.label}</button>
            ))}
          </div>
        ) : <span className="text-sm text-muted">One size</span>}
        {qty > 0 ? <Stepper name={`${item.name}, ${size}`} qty={qty} canAdd={!block} onChange={(n) => setCartQty(item.id, size, n)} /> : <button disabled={!!block} aria-label={`Add ${item.name}, ${size}`}
          onClick={add}
          className="rounded-lg bg-brand px-6 py-2 font-semibold text-white transition-transform hover:bg-brand-deep active:scale-95 disabled:bg-mist disabled:px-3 disabled:text-sm disabled:text-muted">
          {block === 'soldOut' ? 'Sold out for this batch' : block === 'paused' ? 'Not taking orders' : block ? 'Closed' : 'Add'}
        </button>}
      </div>
    </li>
  )
}

export default function Menu() {
  const { cart, view: { slotId }, setView, setCartQty } = useStore()
  // Coming back with a cart opens on that kitchen's dishes, since those are the ones that can join it.
  const [cuisine, setCuisine] = useState(cart.length ? getItem(cart[0].itemId).cuisine : 'All')
  const [pending, setPending] = useState<Pick | null>(null)
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const value = cart.reduce((sum, l) => sum + getSize(l.itemId, l.size).campusPrice * l.qty, 0)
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
      {closed && <p role="status" className="bg-brand-soft px-4 py-2.5 text-sm font-semibold">{closed}</p>}
      <ul className="flex-1 overflow-y-auto px-4">
        <li className="pt-3 text-sm text-muted">Photos show the dish. Drawings show your portion.</li>
        {seed.items.filter((i) => cuisine === 'All' || i.cuisine === cuisine).map((i) => <ItemCard key={i.id} item={i} onSwitch={setPending} />)}
      </ul>
      {pending && count > 0 ? (
        <div role="alertdialog" onKeyDown={(e) => { if (e.key === 'Escape') setPending(null) }} aria-labelledby="switch-title" className="rise border-t border-line bg-white p-4">
          <p id="switch-title" className="text-lg font-semibold">Start a new cart?</p>
          <p className="pt-0.5 pb-3 text-[15px] text-muted">One order comes from one kitchen. Your {getRestaurant(cartRestaurant(cart)!).name} dishes will be removed.</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button autoFocus onClick={() => setPending(null)} className="rounded-xl border border-line py-3 font-semibold hover:border-ink">Keep my cart</button>
            <button onClick={() => { setCartQty(pending.item.id, pending.size, 1); setPending(null) }} className="rounded-xl bg-brand py-3 font-semibold text-white hover:bg-brand-deep">Start new cart</button>
          </div>
        </div>
      ) : count > 0 && (
        <div className="rise px-3 pt-2 pb-3">
          <button onClick={() => setView({ screen: 'checkout' })} className="flex w-full items-center justify-between rounded-xl bg-ink px-4 py-3 text-left text-white transition-transform active:scale-[.98]">
            <span className="font-semibold">{count} {count === 1 ? 'item' : 'items'}, {rupees(value)}</span>
            <span className="font-semibold">View cart →</span>
          </button>
        </div>
      )}
    </>
  )
}
