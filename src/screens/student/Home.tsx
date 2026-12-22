import { useState } from 'react'
import { PrimaryButton } from '../../components/ui'
import { getHostel, getItem, getSlot, seed } from '../../data'
import { formatLeft, formatTime, formatWindow, toMinutes } from '../../store/clock'
import { latestDemoOrder, useStore } from '../../store/useStore'
import { useClosedMessage } from './shared'

export default function Home() {
  const { clock, orders, slotStatus, view, setView } = useStore()
  const [note, setNote] = useState(false)
  const slot = getSlot(view.slotId)
  const hostel = getHostel(slot.hostelId)
  const closed = useClosedMessage(slot.id)
  const count = orders.filter((o) => o.slotId === slot.id).length + slot.backgroundOrders
  const mine = latestDemoOrder(orders)
  return (
    <div className="flex-1 overflow-y-auto px-4 pb-5">
      <div className="flex gap-1 border-b border-line text-sm" aria-hidden="true">
        {['Food', 'Campus Mode', 'Instamart'].map((t) => (
          <span key={t} className={`px-2.5 py-2.5 ${t === 'Campus Mode' ? 'border-b-[3px] border-brand font-semibold' : 'text-muted'}`}>{t}</span>
        ))}
      </div>
      <p className="pt-4 text-sm text-muted">{seed.campus.name}, {hostel.name}</p>
      <h1 className="pt-1 text-[27px] leading-[1.15] font-bold text-balance">Order by {parseInt(formatTime(slot.cutoff))}, eat by {slot.name === 'Dinner' ? 9 : 2}</h1>
      <p className="pt-1.5 text-[15px] text-muted">A filling meal at a price you know, waiting at your hostel gate.</p>

      <div className="mt-4 grid grid-cols-2 rounded-xl bg-mist p-1 text-sm" role="group" aria-label="Choose a batch">
        {seed.slots.filter((s) => s.hostelId === hostel.id).map((s) => (
          <button key={s.id} aria-pressed={s.id === slot.id} onClick={() => setView({ slotId: s.id })}
            className={`rounded-lg py-2 ${s.id === slot.id ? 'bg-white font-semibold' : 'text-muted'}`}>{s.name}</button>
        ))}
      </div>

      <section className={`mt-3 rounded-2xl p-4 ${closed ? 'bg-mist' : 'bg-brand-soft'}`}>
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">{slot.name} batch</h2>
          <span className={`text-sm font-semibold ${closed ? 'text-muted' : 'text-brand'}`}>{closed ? 'Closed' : 'Open'}</span>
        </div>
        {!closed && (
          <p className="pt-2 font-ticket text-5xl leading-none font-semibold">{formatLeft(toMinutes(slot.cutoff) - clock)}
            <span className="pl-2 text-xl font-medium text-muted">left to order</span></p>
        )}
        <dl className="mt-3 grid grid-cols-[72px_1fr] gap-y-1 text-[15px]">
          <dt className="text-muted">Order by</dt><dd className="font-semibold">{formatTime(slot.cutoff)}</dd>
          <dt className="text-muted">Pickup</dt><dd className="font-semibold">{formatWindow(slot.pickupStart, slot.pickupEnd)}</dd>
          <dt className="text-muted">Where</dt><dd className="font-semibold">{hostel.pickupPoint}</dd>
        </dl>
        <p className="mt-3 border-t border-ink/10 pt-3 text-[15px]"><b>{count} orders</b> from your hostel {closed ? 'in this batch' : 'so far'}</p>
        <div className="pt-3">
          {closed ? <p className="text-[15px] font-semibold">{closed}</p>
            : <PrimaryButton onClick={() => setView({ screen: 'menu' })}>See the menu</PrimaryButton>}
        </div>
      </section>

      {mine && (
        <button onClick={() => setView({ screen: 'status' })} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-line p-4 text-left hover:border-ink">
          <span><span className="block text-sm text-muted">Your order</span><span className="font-semibold">{getItem(mine.itemId).name}, {mine.size}</span></span>
          <span className="text-sm font-semibold text-brand">{slotStatus[mine.slotId] === 'AT_PICKUP' && mine.status === 'AT_PICKUP' ? 'Ready to collect' : 'Track'} →</span>
        </button>
      )}
      <button onClick={() => setNote(true)} className="mt-4 text-sm text-muted underline underline-offset-4">Order normally instead</button>
      {note && <p role="status" className="pt-1.5 text-sm text-muted">Regular Swiggy ordering stays available. It isn’t part of this prototype.</p>}
    </div>
  )
}
