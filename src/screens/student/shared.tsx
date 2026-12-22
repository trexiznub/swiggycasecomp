import { useState } from 'react'
import { getHostel, getSlot, seed } from '../../data'
import { formatTime } from '../../store/clock'
import { useStore, type StudentScreen } from '../../store/useStore'

export const TopBar = ({ title, back }: { title: string; back: StudentScreen }) => {
  const setView = useStore((s) => s.setView)
  return (
    <div className="flex items-center gap-1 border-b border-line bg-white px-3 py-1.5">
      <button aria-label="Back" onClick={() => setView({ screen: back })} className="grid size-10 place-items-center rounded-full text-xl hover:bg-mist">←</button>
      <h1 className="text-lg font-bold">{title}</h1>
    </div>
  )
}

export const MAX_PER_DISH = 5

/** Minus, count, plus. Going below one removes the dish. */
export const Stepper = ({ name, qty, canAdd, disabled = false, onChange }: {
  name: string; qty: number; canAdd: boolean; disabled?: boolean; onChange: (qty: number) => void
}) => {
  // This replaces the Add button, so the second half of a double-click must not count as "one more".
  const [shownAt] = useState(() => performance.now())
  const change = (n: number) => { if (performance.now() - shownAt > 300) onChange(n) }
  const step = 'grid size-10 rounded-xl -outline-offset-3! place-items-center text-xl font-bold hover:bg-brand-soft disabled:text-steam disabled:hover:bg-transparent'
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="flex h-10 w-[112px] shrink-0 items-center justify-between overflow-hidden rounded-xl border border-line bg-white text-brand shadow-card">
      <button className={step} aria-label={`One fewer ${name}`} disabled={disabled} onClick={() => change(qty - 1)}>−</button>
      <span aria-live="polite" className="w-5 text-center font-extrabold">{qty}</span>
      <button className={step} aria-label={`One more ${name}`} disabled={disabled || !canAdd || qty >= MAX_PER_DISH} onClick={() => change(qty + 1)}>+</button>
    </div>
  )
}

/** e.g. "Batch closed. Next batch: Lunch tomorrow, order by 11:30 am" */
export const useClosedMessage = (slotId: string) => {
  const status = useStore((s) => s.slotStatus)
  if (status[slotId] === 'OPEN') return null
  const hostel = getHostel(getSlot(slotId).hostelId)
  const mine = seed.slots.filter((s) => s.hostelId === hostel.id)
  const today = mine.find((s) => status[s.id] === 'OPEN')
  const next = today ?? mine[0]
  return `Batch closed. Next batch: ${next.name} ${today ? 'today' : 'tomorrow'}, order by ${formatTime(next.cutoff)}`
}
