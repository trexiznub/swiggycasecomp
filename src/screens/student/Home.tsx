import { useState } from 'react'
import { DishArt, Steam } from '../../components/DishArt'
import DishPhoto from '../../components/DishPhoto'
import { PrimaryButton } from '../../components/ui'
import { getHostel, getItem, getSlot, seed } from '../../data'
import photos from '../../data/photos.json'
import { formatLeft, formatTime, formatWindow, toMinutes } from '../../store/clock'
import { useStore } from '../../store/useStore'
import { useClosedMessage } from './shared'

/** One dish per cuisine, preferring one that has a photo. */
const cuisines = [...new Set(seed.items.map((i) => i.cuisine))].map((c) => {
  const dishes = seed.items.filter((i) => i.cuisine === c)
  return dishes.find((i) => i.id in photos) ?? dishes[0]
})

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
    <div className="@container flex-1 overflow-y-auto bg-mist pb-5">
      <header className="bg-white px-4 pt-1.5 pb-3">
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 shrink-0 fill-flame"><path fillRule="evenodd" d="M12 2a8 8 0 0 0-8 8c0 5.6 8 12 8 12s8-6.4 8-12a8 8 0 0 0-8-8Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" /></svg>
          <p className="min-w-0 flex-1 leading-tight"><b className="block text-[17px] font-extrabold">{hostel.name}</b><span className="text-sm text-muted">{seed.campus.name}</span></p>
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-ink text-sm font-bold text-white">{seed.demo.studentName[0]}</span>
        </div>
        <div className="mt-3 flex rounded-2xl bg-mist p-1 text-center text-sm" aria-hidden="true">
          {['Food', 'Campus Mode', 'Instamart'].map((t) => (
            <span key={t} className={`flex-auto rounded-xl px-2 py-2 whitespace-nowrap ${t === 'Campus Mode' ? 'bg-white font-bold text-brand shadow-card' : 'text-muted'}`}>{t}</span>
          ))}
        </div>
      </header>

      <div className="space-y-3 p-3">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-brand from-45% to-flame px-4 py-5 text-white">
        <DishArt item={getItem('momo-steam')} size="Regular" className="absolute -right-10 -bottom-9 w-28 @min-[340px]:-right-8 @min-[340px]:-bottom-8 @min-[340px]:w-40" />
        <Steam className="absolute right-8 bottom-[118px] hidden w-14 @min-[340px]:block" />
        <h1 className="relative text-[30px] leading-[1.08] font-extrabold tracking-tight">Order by {formatTime(slot.cutoff).replace(/(:00)? [ap]m/, '')},<br />eat by {slot.name === 'Dinner' ? 9 : 2}</h1>
        <p className="relative max-w-[160px] @min-[340px]:max-w-[176px] pt-2 text-[15px] leading-snug font-medium">A filling meal at a price you know, waiting at your hostel gate.</p>
      </div>

      <section className="rounded-3xl bg-white p-4 shadow-card">
        <div className="mb-3 grid grid-cols-2 rounded-full bg-mist p-1 text-sm" role="group" aria-label="Choose a batch">
          {seed.slots.filter((s) => s.hostelId === hostel.id).map((s) => (
            <button key={s.id} aria-pressed={s.id === slot.id} onClick={() => setView({ slotId: s.id })}
              className={`rounded-full py-1.5 ${s.id === slot.id ? 'bg-ink font-bold text-white' : 'text-muted'}`}>{s.name}</button>
          ))}
        </div>
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold">{slot.name} batch</h2>
          <span className={`text-sm font-semibold ${closed ? 'text-muted' : 'text-brand-deep'}`}>{closed ? 'Closed' : 'Open'}</span>
        </div>
        {!closed && (
          <p className="pt-1 text-[34px] leading-tight font-extrabold tracking-tight">{formatLeft(toMinutes(slot.cutoff) - clock)}
            <span className="pl-1.5 text-base font-medium tracking-normal whitespace-nowrap text-muted">left to order</span></p>
        )}
        <dl className="relative mt-3 grid grid-cols-[auto_1fr] gap-x-10 text-[15px] before:absolute before:top-[5px] before:right-0 before:left-0 before:h-0.5 before:bg-ink/20">
          {[['Order by', formatTime(slot.cutoff)], ['Pickup', formatWindow(slot.pickupStart, slot.pickupEnd), hostel.pickupPoint]].map(([label, ...lines], i) => (
            <div key={label} className={`relative pt-4 before:absolute before:top-0 before:left-0 before:size-3 before:rounded-full ${i ? 'before:bg-ink' : 'before:bg-brand'}`}>
              <dt className="text-sm text-muted">{label}</dt>{lines.map((l) => <dd key={l} className="leading-snug font-semibold">{l}</dd>)}
            </div>
          ))}
        </dl>
        <p className="mt-3 flex items-center gap-2.5 text-[15px]">
          {faces.length > 0 && <span className="flex shrink-0 -space-x-2" aria-hidden="true">{faces.map((o, i) => (
            <span key={o.id} className={`grid size-7 place-items-center rounded-full border-2 border-white text-xs font-bold ${['bg-peach', 'bg-ink text-white', 'bg-brand text-white'][i % 3]}`}>{o.studentName[0]}</span>
          ))}</span>}
          <span><b>{count} orders</b> from your hostel {closed ? 'in this batch' : 'so far'}</span></p>
        <div className="pt-3">
          {closed ? <p className="text-[15px] font-semibold">{closed}</p>
            : <PrimaryButton onClick={() => setView({ screen: 'menu', cuisine: 'All' })}>See the menu</PrimaryButton>}
        </div>
      </section>

      {mine.map((o) => (
        <button key={o.id} onClick={() => setView({ screen: 'status', orderId: o.id })} className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-card hover:bg-brand-soft">
          <span><span className="block text-sm text-muted">Your order</span><span className="font-semibold">{getItem(o.lines[0].itemId).name}, {o.lines[0].size}{o.lines.length > 1 && ` + ${o.lines.length - 1} more`}</span></span>
          <span className="ml-3 shrink-0 text-sm font-semibold whitespace-nowrap text-brand">{slotStatus[o.slotId] === 'AT_PICKUP' && o.status === 'AT_PICKUP' ? 'Ready to collect' : 'Track'} →</span>
        </button>
      ))}
      {!closed && (
        <section>
          <h2 className="px-1 pt-1 pb-2 font-bold">What’s cooking</h2>
          <div className="flex gap-3 overflow-x-auto [scrollbar-width:none]">
            {cuisines.map((c) => (
              <button key={c.cuisine} onClick={() => setView({ screen: 'menu', cuisine: c.cuisine })} className="w-[72px] shrink-0 text-center text-sm font-semibold">
                <DishPhoto item={c} size={c.sizes[0].label} className="mb-1 size-[72px] rounded-full" />{c.cuisine}
              </button>
            ))}
          </div>
        </section>
      )}
      <button onClick={() => setNote(true)} className="px-1 text-sm text-muted underline underline-offset-4">Order normally instead</button>
      {note && <p role="status" className="px-1 text-sm text-muted">Regular Swiggy ordering stays available. It isn’t part of this prototype.</p>}
      </div>
    </div>
  )
}
