import { NavLink } from 'react-router-dom'
import { getSlot, seed } from '../data'
import { formatTime, toMinutes } from '../store/clock'
import { useStore } from '../store/useStore'
import { Simulated } from './ui'

const layouts = [['/student', 'Student'], ['/', 'Student + Restaurant'], ['/ops', 'Operations']]

export default function DemoBar() {
  const { clock, slotStatus, setClock, addFakeOrders, resetDemo } = useStore()
  const slot = getSlot(seed.demo.slotId)
  const status = slotStatus[slot.id]
  const btn = 'rounded-md bg-white/12 px-2.5 py-1 whitespace-nowrap transition-colors hover:bg-white/25 disabled:text-steam disabled:opacity-60 disabled:hover:bg-white/12'
  return (
    <header className="z-20 sm:sticky sm:top-0 flex flex-wrap items-center gap-x-2 gap-y-2 bg-ink sm:gap-x-4 px-3 py-2 sm:px-5 text-sm text-white">
      <div className="flex items-center gap-2">
        <Simulated dark />
        <span className="font-extrabold tracking-tight text-lg leading-none" aria-label="Demo clock">{formatTime(clock)}</span>
      </div>
      <div className="order-last -mx-3 flex w-[calc(100%+1.5rem)] flex-wrap gap-1.5 px-3 max-sm:text-xs sm:mx-0 sm:w-auto sm:px-0 xl:order-none">
        <button className={btn} disabled={status !== 'OPEN'} onClick={() => setClock(toMinutes(slot.cutoff))}>Jump to cutoff</button>
        <button className={btn} disabled={status === 'AT_PICKUP' || status === 'CLOSED'} onClick={() => setClock(toMinutes(slot.pickupStart))}>Jump to pickup</button>
        <button className={btn} disabled={status !== 'AT_PICKUP'} onClick={() => setClock(toMinutes(slot.pickupEnd))}>End pickup</button>
        <button className={btn} disabled={status !== 'OPEN'} onClick={() => addFakeOrders(3)}>Add 3 orders</button>
        <button className={btn} onClick={resetDemo}>Reset demo</button>
      </div>
      <nav className="ml-auto flex rounded-lg bg-white/12 p-0.5" aria-label="Layout">
        {layouts.map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `rounded-md px-1.5 py-1 whitespace-nowrap transition-colors max-sm:text-xs sm:px-3 ${isActive ? 'bg-white font-semibold text-ink' : 'text-steam hover:text-white'}`}>{to === '/' ? <><span className="sm:hidden">Both</span><span className="hidden sm:inline">{label}</span></> : label}</NavLink>
        ))}
      </nav>
    </header>
  )
}
