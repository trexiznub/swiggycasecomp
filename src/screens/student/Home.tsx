import { useState } from 'react'
import { DishArt, Steam } from '../../components/DishArt'
import { PrimaryButton } from '../../components/ui'
import { getHostel, getItem, getSlot, seed } from '../../data'
import { formatLeft, formatTime, formatWindow, toMinutes } from '../../store/clock'
import { useStore } from '../../store/useStore'
import { useClosedMessage } from './shared'

export default function Home() {
  const { clock, orders, slotStatus, view, setView } = useStore()
  const [note, setNote] = useState(false)
  const slot = getSlot(view.slotId)
  const hostel = getHostel(slot.hostelId)
  const closed = useClosedMessage(slot.id)
  const count = orders.filter((o) => o.slotId === slot.id).length + slot.backgroundOrders
  const mine = orders.filter((o) => o.isDemoUser).reverse()
  const faces = orders.filter((o) => o.slotId === slot.id).slice(-3)
  return (
    <div className="@container flex-1 overflow-y-auto pb-5">
      <div className="relative overflow-hidden bg-brand px-4 pb-16 text-white">
      <div className="absolute -right-16 -bottom-20 size-44 @min-[340px]:size-64 rounded-full bg-flame" />
      <Steam className="absolute right-12 bottom-[132px] hidden w-20 @min-[340px]:block" />
      <DishArt item={getItem('momo-steam')} size="Regular" className="absolute -right-6 -bottom-6 w-28 @min-[340px]:-right-9 @min-[340px]:-bottom-9 @min-[340px]:w-48" />
      <div className="relative">
      <div className="flex gap-1 text-sm" aria-hidden="true">
        {['Food', 'Campus Mode', 'Instamart'].map((t) => (
          <span key={t} className={`px-2.5 py-2.5 ${t === 'Campus Mode' ? 'border-b-[3px] border-white font-semibold' : ''}`}>{t}</span>
        ))}
      </div>
      <p className="pt-4 text-sm">{seed.campus.name}, {hostel.name}</p>
      <h1 className="pt-1 font-ticket text-[54px] leading-[.92] font-bold">Order by {formatTime(slot.cutoff).replace(/(:00)? [ap]m/, '')},<br />eat by {slot.name === 'Dinner' ? 9 : 2}</h1>
      <p className="max-w-[172px] @min-[340px]:max-w-[190px] pt-2.5 text-[15px] leading-snug">A filling meal at a price you know, waiting at your hostel gate.</p>
      </div>
      </div>

      <div className="relative -mt-10 px-4">
      <div className="grid grid-cols-2 rounded-t-2xl bg-ink p-1.5 text-sm text-white" role="group" aria-label="Choose a batch">
        {seed.slots.filter((s) => s.hostelId === hostel.id).map((s) => (
          <button key={s.id} aria-pressed={s.id === slot.id} onClick={() => setView({ slotId: s.id })}
            className={`rounded-lg py-2 ${s.id === slot.id ? 'bg-white font-semibold text-ink' : 'text-steam'}`}>{s.name}</button>
        ))}
      </div>

      <section className={`rounded-b-2xl p-4 ${closed ? 'bg-mist' : 'bg-brand-soft'}`}>
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">{slot.name} batch</h2>
          <span className={`text-sm font-semibold ${closed ? 'text-muted' : 'text-brand-deep'}`}>{closed ? 'Closed' : 'Open'}</span>
        </div>
        {!closed && (
          <p className="pt-1 font-ticket text-5xl leading-none font-bold @min-[340px]:text-6xl">{formatLeft(toMinutes(slot.cutoff) - clock)}
            <span className="pl-2 text-lg font-medium whitespace-nowrap @min-[340px]:text-xl text-muted">left to order</span></p>
        )}
        <dl className="relative mt-4 grid grid-cols-[auto_1fr] gap-x-10 text-[15px] before:absolute before:top-[5px] before:right-0 before:left-0 before:h-0.5 before:bg-ink/20">
          {[['Order by', formatTime(slot.cutoff)], ['Pickup', formatWindow(slot.pickupStart, slot.pickupEnd), hostel.pickupPoint]].map(([label, ...lines], i) => (
            <div key={label} className={`relative pt-4 before:absolute before:top-0 before:left-0 before:size-3 before:rounded-full ${i ? 'before:bg-ink' : 'before:bg-brand'}`}>
              <dt className="text-sm text-muted">{label}</dt>{lines.map((l) => <dd key={l} className="leading-snug font-semibold">{l}</dd>)}
            </div>
          ))}
        </dl>
        <p className="mt-3 flex items-center gap-2.5 text-[15px]">
          {faces.length > 0 && <span className="flex shrink-0 -space-x-2" aria-hidden="true">{faces.map((o, i) => (
            <span key={o.id} className={`grid size-7 place-items-center rounded-full border-2 border-brand-soft text-xs font-bold ${['bg-peach', 'bg-ink text-white', 'bg-brand text-white'][i % 3]}`}>{o.studentName[0]}</span>
          ))}</span>}
          <span><b>{count} orders</b> from your hostel {closed ? 'in this batch' : 'so far'}</span></p>
        <div className="pt-3">
          {closed ? <p className="text-[15px] font-semibold">{closed}</p>
            : <PrimaryButton onClick={() => setView({ screen: 'menu' })}>See the menu</PrimaryButton>}
        </div>
      </section>

      {mine.map((o) => (
        <button key={o.id} onClick={() => setView({ screen: 'status', orderId: o.id })} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-line p-4 text-left hover:border-ink">
          <span><span className="block text-sm text-muted">Your order</span><span className="font-semibold">{getItem(o.lines[0].itemId).name}, {o.lines[0].size}{o.lines.length > 1 && ` + ${o.lines.length - 1} more`}</span></span>
          <span className="ml-3 shrink-0 text-sm font-semibold whitespace-nowrap text-brand">{slotStatus[o.slotId] === 'AT_PICKUP' && o.status === 'AT_PICKUP' ? 'Ready to collect' : 'Track'} →</span>
        </button>
      ))}
      <button onClick={() => setNote(true)} className="mt-4 text-sm text-muted underline underline-offset-4">Order normally instead</button>
      {note && <p role="status" className="pt-1.5 text-sm text-muted">Regular Swiggy ordering stays available. It isn’t part of this prototype.</p>}
      </div>
    </div>
  )
}
