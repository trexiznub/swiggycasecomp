import { useEffect, useRef, useState } from 'react'
import DishPhoto from '../../components/DishPhoto'
import { PrimaryButton, Simulated, rupees } from '../../components/ui'
import { config, getHostel, getItem, getRestaurant, getSize, getSlot } from '../../data'
import { campusTotal, normalTotal } from '../../lib/economics'
import { formatWindow } from '../../store/clock'
import { cartBlock, cartRestaurant, orderBlock, plateCount, useStore } from '../../store/useStore'
import { Stepper, TopBar, useClosedMessage } from './shared'

export default function Checkout() {
  const state = useStore()
  const { cart, view, setView, setCartQty, placeOrder } = state
  const [paying, setPaying] = useState(false)
  const timer = useRef<number>(undefined)
  const closed = useClosedMessage(view.slotId)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const restaurantId = cartRestaurant(cart)
  if (!restaurantId) {
    return (
      <>
        <TopBar title="Checkout" back="menu" />
        <div className="grid flex-1 place-content-center gap-4 px-8 text-center">
          <p className="text-lg font-semibold">Your cart is empty</p>
          <PrimaryButton onClick={() => setView({ screen: 'menu' })}>See the menu</PrimaryButton>
        </div>
      </>
    )
  }

  const restaurant = getRestaurant(restaurantId)
  const slot = getSlot(view.slotId)
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const items = cart.reduce((sum, l) => sum + getSize(l.itemId, l.size).campusPrice * l.qty, 0)
  const total = campusTotal(items, config)
  const normal = normalTotal(cart.reduce((sum, l) => sum + getSize(l.itemId, l.size).normalPrice * l.qty, 0), config)
  const block = cartBlock(state)

  const pay = () => {
    setPaying(true)
    timer.current = window.setTimeout(() => {
      setPaying(false)
      if (placeOrder()) setView({ screen: 'status' })
    }, 1000)
  }
  const card = 'rounded-2xl bg-white px-4 py-3 shadow-card'
  const row = 'flex justify-between py-1 text-[15px]'
  return (
    <>
      <TopBar title="Checkout" back="menu" />
      <div className="flex-1 space-y-3 overflow-y-auto bg-mist p-3">
        <section className={card}>
        <h2 className="text-lg font-bold">{restaurant.name}</h2>
        <ul>
          {cart.map(({ itemId, size, qty }) => {
            const item = getItem(itemId)
            const chosen = getSize(itemId, size)
            const canAdd = !orderBlock(state, slot.id, itemId, plateCount(cart, itemId) + 1)
            return (
              <li key={itemId + size} className="flex gap-3 border-b border-line py-3 last:border-0 last:pb-1">
                <DishPhoto item={item} size={size} className="size-[72px] shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <h3 className="leading-snug font-bold">{item.name}, {size}</h3>
                  <p className="text-sm text-muted">{chosen.portionFacts}</p>
                  <div className="flex items-center justify-between pt-1.5">
                    <Stepper name={`${item.name}, ${size}`} qty={qty} canAdd={canAdd} disabled={paying} onChange={(n) => setCartQty(itemId, size, n)} />
                    <span className="font-bold">{rupees(chosen.campusPrice * qty)}</span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        <button disabled={paying} onClick={() => setView({ screen: 'menu', cuisine: getItem(cart[0].itemId).cuisine })} className="pt-3 text-[15px] font-bold text-brand hover:underline">+ Add more from {restaurant.name}</button>
        </section>

        <section className={card}>
          <h2 className="pb-1 font-bold">Bill details</h2>
          <div className={row}><span>{count > 1 ? `Item price (${count} items)` : 'Item price'}</span><span>{rupees(items)}</span></div>
          <div className={row}><span>Drop fee</span><span>{rupees(config.dropFee)}</span></div>
          <div className={row}><span>Platform fee</span><span>{rupees(config.platformFeeCampus)}</span></div>
          <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-steam pt-2.5">
            <span className="text-lg font-bold">Total</span>
            <span className="text-[28px] leading-none font-extrabold tracking-tight">{rupees(total)}</span>
          </div>
          <p className="pt-2.5 text-[15px] font-semibold text-leaf">No minimum order. Price locked at {rupees(total)}.</p>
        </section>
        <section className={`${card} text-[15px]`}>
          <p>Same meal ordered normally: about <b>{rupees(normal)}</b></p>
          <div aria-hidden="true" className="space-y-1 pt-1.5"><div className="h-2.5 rounded-full bg-flame transition-[width] duration-500" style={{ width: `${(total / normal) * 100}%` }} /><div className="h-2.5 rounded-full bg-line" /></div>
        </section>
        <section className={`${card} text-[15px]`}>
          <h2 className="text-sm text-muted">Pickup</h2>
          <p><b>{formatWindow(slot.pickupStart, slot.pickupEnd)}</b>, {getHostel(slot.hostelId).pickupPoint}</p>
        </section>
      </div>
      <div className="border-t border-line bg-white px-4 pt-3 pb-3">
        {(closed || block === 'soldOut' || block === 'paused') && !paying &&
          <p role="status" className="pb-2.5 text-sm font-semibold">{closed ?? (block === 'soldOut' ? 'Not enough left in this batch.' : 'This restaurant has paused new orders.')}</p>}
        <PrimaryButton disabled={!!block || paying} onClick={pay}>{paying ? 'Paying…' : `Pay ${rupees(total)}`}</PrimaryButton>
        <p className="pt-2 text-center text-xs text-muted"><Simulated /> No real payment is taken</p>
      </div>
    </>
  )
}
