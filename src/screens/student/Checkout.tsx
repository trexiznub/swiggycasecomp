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
  const row = 'flex justify-between py-1 text-[15px]'
  return (
    <>
      <TopBar title="Checkout" back="menu" />
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <h2 className="pt-3 text-lg font-semibold">{restaurant.name}</h2>
        <ul>
          {cart.map(({ itemId, size, qty }) => {
            const item = getItem(itemId)
            const chosen = getSize(itemId, size)
            const canAdd = !orderBlock(state, slot.id, itemId, plateCount(cart, itemId) + 1)
            return (
              <li key={itemId + size} className="flex gap-3 border-b border-line py-3">
                <DishPhoto item={item} size={size} className="size-[72px] shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <h3 className="leading-snug font-semibold">{item.name}, {size}</h3>
                  <p className="text-sm text-muted">{chosen.portionFacts}</p>
                  <div className="flex items-center justify-between pt-1.5">
                    <Stepper name={`${item.name}, ${size}`} qty={qty} canAdd={canAdd} disabled={paying} onChange={(n) => setCartQty(itemId, size, n)} />
                    <span className="font-semibold">{rupees(chosen.campusPrice * qty)}</span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        <button disabled={paying} onClick={() => setView({ screen: 'menu' })} className="py-3 text-[15px] font-semibold text-brand hover:underline">+ Add more from {restaurant.name}</button>

        <div>
          <div className={row}><span>{count > 1 ? `Item price (${count} items)` : 'Item price'}</span><span>{rupees(items)}</span></div>
          <div className={row}><span>Drop fee</span><span>{rupees(config.dropFee)}</span></div>
          <div className={row}><span>Platform fee</span><span>{rupees(config.platformFeeCampus)}</span></div>
          <div className="mt-1.5 flex items-baseline justify-between border-t-2 border-ink pt-2.5">
            <span className="text-lg font-semibold">Total</span>
            <span className="font-ticket text-5xl leading-none font-bold">{rupees(total)}</span>
          </div>
        </div>
        <p className="pt-3 text-[15px] font-semibold text-leaf">No minimum order. Price locked at {rupees(total)}.</p>
        <div className="mt-3 text-[15px]">
          <p>Same meal ordered normally: about <b>{rupees(normal)}</b></p>
          <div aria-hidden="true" className="space-y-1 pt-1.5"><div className="h-2.5 rounded-full bg-brand transition-[width] duration-500" style={{ width: `${(total / normal) * 100}%` }} /><div className="h-2.5 rounded-full bg-line" /></div>
        </div>
        <p className="pt-4 text-[15px]"><span className="block text-sm text-muted">Pickup</span>
          <b>{formatWindow(slot.pickupStart, slot.pickupEnd)}</b>, {getHostel(slot.hostelId).pickupPoint}</p>
      </div>
      <div className="border-t border-line px-4 pt-3 pb-4">
        {(closed || block === 'soldOut' || block === 'paused') && !paying &&
          <p role="status" className="pb-2.5 text-sm font-semibold">{closed ?? (block === 'soldOut' ? 'Not enough left in this batch.' : 'This restaurant has paused new orders.')}</p>}
        <PrimaryButton disabled={!!block || paying} onClick={pay}>{paying ? 'Paying…' : `Pay ${rupees(total)}`}</PrimaryButton>
        <p className="pt-2 text-center text-xs text-muted"><Simulated /> No real payment is taken</p>
      </div>
    </>
  )
}
