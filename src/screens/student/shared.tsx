import { getHostel, getSlot, seed } from '../../data'
import { formatTime } from '../../store/clock'
import { useStore, type StudentScreen } from '../../store/useStore'

export const TopBar = ({ title, back }: { title: string; back: StudentScreen }) => {
  const setView = useStore((s) => s.setView)
  return (
    <div className="flex items-center gap-1 border-b border-line px-3 py-1.5">
      <button aria-label="Back" onClick={() => setView({ screen: back })} className="grid size-10 place-items-center rounded-full text-xl hover:bg-mist">←</button>
      <h1 className="text-lg font-semibold">{title}</h1>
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
