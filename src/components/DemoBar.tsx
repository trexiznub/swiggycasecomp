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
  const btn = 'rounded-md border border-line px-2.5 py-1 hover:border-ink disabled:text-muted disabled:opacity-60 disabled:hover:border-line'
  return (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line bg-white px-5 py-2 text-sm">
      <div className="flex items-center gap-2">
        <Simulated />
        <span className="font-ticket text-2xl leading-none font-semibold" aria-label="Demo clock">{formatTime(clock)}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button className={btn} disabled={status !== 'OPEN'} onClick={() => setClock(toMinutes(slot.cutoff))}>Jump to cutoff</button>
        <button className={btn} disabled={status === 'AT_PICKUP' || status === 'CLOSED'} onClick={() => setClock(toMinutes(slot.pickupStart))}>Jump to pickup</button>
        <button className={btn} disabled={status !== 'AT_PICKUP'} onClick={() => setClock(toMinutes(slot.pickupEnd))}>End pickup</button>
        <button className={btn} disabled={status !== 'OPEN'} onClick={() => addFakeOrders(3)}>Add 3 orders</button>
        <button className={btn} onClick={resetDemo}>Reset demo</button>
      </div>
      <nav className="ml-auto flex rounded-lg bg-mist p-0.5" aria-label="Layout">
        {layouts.map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `rounded-md px-3 py-1 ${isActive ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{label}</NavLink>
        ))}
      </nav>
    </header>
  )
}
