import RouteScene from '../../components/RouteScene'
import { PrimaryButton, Simulated, rupees } from '../../components/ui'
import { getHostel, getItem, getRestaurant, getSlot } from '../../data'
import { formatTime, formatWindow } from '../../store/clock'
import { openOrder, useStore } from '../../store/useStore'
import type { OrderStatus } from '../../types'
import { TopBar } from './shared'

const flow: OrderStatus[] = ['PLACED', 'BATCH_LOCKED', 'PICKED_UP', 'AT_PICKUP', 'COLLECTED', 'RATED']

export default function Status() {
  const { orders, view, slotStatus, collect, setView } = useStore()
  const order = openOrder({ orders, view })
  if (!order) return null
  const restaurant = getRestaurant(getItem(order.lines[0].itemId).restaurantId)
  const slot = getSlot(order.slotId)
  const gate = getHostel(slot.hostelId).pickupPoint
  const at = flow.indexOf(order.status)
  const missed = order.status === 'AT_PICKUP' && slotStatus[slot.id] === 'CLOSED'
  const steps = [
    ['Ordered', `${restaurant.name} has your order`],
    ['Batch locked', at < 1 ? `At ${formatTime(slot.cutoff)}` : 'The kitchen is cooking the whole batch'],
    ['Batch picked up', at < 2 ? `Around ${formatTime(slot.readyBy)}` : 'One rider is bringing everyone’s orders'],
    [at < 3 ? 'At pickup point' : `At ${gate}`, formatWindow(slot.pickupStart, slot.pickupEnd)],
  ]
  return (
    <>
      <TopBar title="Your order" back="home" />
      <div className="flex-1 overflow-y-auto pb-4">
        <RouteScene status={order.status} letter={getHostel(slot.hostelId).letter} />
        <div className="px-4 pt-4">
        <h2 className="text-lg leading-snug font-semibold">{order.lines.map((l) => <span key={l.itemId + l.size} className="block">{l.qty > 1 && `${l.qty} × `}{getItem(l.itemId).name}, {l.size}</span>)}</h2>
        <p className="text-sm text-muted">Paid {rupees(order.total)}, price locked</p>

        {order.status === 'AT_PICKUP' && (
          <section className="pop torn mt-3 rounded-t-2xl bg-brand px-4 pt-3 pb-6 text-center text-white">
            <p className="font-semibold">Show this code at {gate}</p>
            <p className="py-1 font-extrabold tracking-tight text-[80px] leading-[.95]">{order.pickupCode}</p>
            <p className="text-sm">{missed ? 'Pickup window has ended' : `Collect ${formatWindow(slot.pickupStart, slot.pickupEnd)}`}</p>
          </section>
        )}
        {at >= 4 && <p className="mt-4 rounded-2xl bg-leaf-soft px-4 py-4 text-lg font-semibold text-leaf">Collected. Enjoy your meal!</p>}

        <ol className="mt-4">
          {steps.map(([title, detail], i) => {
            const done = i <= at
            return (
              <li key={i} aria-current={i === at ? 'step' : undefined} className="relative flex gap-3.5 pb-6 last:pb-2">
                {i < 3 && <span className={`absolute top-6 bottom-0 left-[11px] w-0.5 ${i < at ? 'bg-leaf' : 'bg-line'}`} />}
                <span className={`z-10 grid size-6 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${done ? 'bg-leaf' : 'border-2 border-line bg-white'}`}>{done && '✓'}</span>
                <div className={done ? '' : 'text-muted'}><p className={`leading-6 ${i === at ? 'font-bold' : 'font-medium'}`}>{title}</p><p className="text-sm text-muted">{detail}</p></div>
              </li>
            )
          })}
        </ol>
        </div>
      </div>
      <div className="border-t border-line px-4 pt-3 pb-4 text-center text-sm text-muted">
        {order.status === 'AT_PICKUP' && !missed && <><PrimaryButton onClick={() => { collect(order.id); setView({ screen: 'check' }) }}>I’ve collected</PrimaryButton><p className="pt-2 text-xs"><Simulated /> Pickup code</p></>}
        {missed && <p>Ask at the gate about uncollected orders.</p>}
        {at < 3 && 'This page updates by itself.'}
        {order.status === 'COLLECTED' && <PrimaryButton onClick={() => setView({ screen: 'check' })}>Was it as described?</PrimaryButton>}
        {order.status === 'RATED' && 'Portion check done. Thank you!'}
      </div>
    </>
  )
}
