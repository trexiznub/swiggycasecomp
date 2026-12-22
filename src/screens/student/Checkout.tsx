import { useEffect, useRef, useState } from 'react'
import { PortionFacts, PrimaryButton, Simulated, rupees } from '../../components/ui'
import { config, getHostel, getItem, getRestaurant, getSize, getSlot } from '../../data'
import { campusTotal, normalTotal } from '../../lib/economics'
import { formatWindow } from '../../store/clock'
import { orderBlock, useStore } from '../../store/useStore'
import { TopBar, useClosedMessage } from './shared'

export default function Checkout() {
  const state = useStore()
  const { view, setView, placeOrder } = state
  const [paying, setPaying] = useState(false)
  const timer = useRef<number>(undefined)
  const closed = useClosedMessage(view.slotId)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  if (!view.itemId) return null

  const { itemId, size, qty } = view
  const item = getItem(itemId)
  const chosen = getSize(itemId, size)
  const slot = getSlot(view.slotId)
  const total = campusTotal(chosen.campusPrice * qty, config)
  const block = orderBlock(state, slot.id, itemId, qty)

  const pay = () => {
    setPaying(true)
    timer.current = window.setTimeout(() => {
      setPaying(false)
      if (placeOrder(itemId, size, qty)) setView({ screen: 'status' })
    }, 1000)
  }
  const row = 'flex justify-between py-1.5 text-[15px]'
  const step = 'grid size-9 place-items-center rounded-lg border border-line text-lg hover:border-ink disabled:text-line'
  return (
    <>
      <TopBar title="Checkout" back="menu" />
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div><h2 className="text-lg leading-snug font-semibold">{item.name}, {size}</h2>
            <p className="text-sm text-muted">{getRestaurant(item.restaurantId).name}</p></div>
          <div className="flex items-center gap-2.5">
            <button className={step} aria-label="One fewer" disabled={qty <= 1 || paying} onClick={() => setView({ qty: qty - 1 })}>−</button>
            <span aria-label="Quantity" className="w-3 text-center font-semibold">{qty}</span>
            <button className={step} aria-label="One more" disabled={qty >= 5 || paying} onClick={() => setView({ qty: qty + 1 })}>+</button>
          </div>
        </div>
        <div className="pt-3"><PortionFacts facts={chosen.portionFacts} /></div>

        <div className="mt-5">
          <div className={row}><span>Item price</span><span>{rupees(chosen.campusPrice * qty)}</span></div>
          <div className={row}><span>Drop fee</span><span>{rupees(config.dropFee)}</span></div>
          <div className={row}><span>Platform fee</span><span>{rupees(config.platformFeeCampus)}</span></div>
          <div className="mt-1.5 flex items-baseline justify-between border-t-2 border-ink pt-2.5">
            <span className="text-lg font-semibold">Total</span>
            <span className="font-ticket text-4xl leading-none font-semibold">{rupees(total)}</span>
          </div>
        </div>
        <p className="pt-3 text-[15px] font-semibold text-leaf">No minimum order. Price locked at {rupees(total)}.</p>
        <p className="mt-3 rounded-xl bg-mist px-3.5 py-3 text-[15px]">Same meal ordered normally: about <b>{rupees(normalTotal(chosen.normalPrice * qty, config))}</b></p>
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
