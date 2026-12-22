import { useState } from 'react'
import { DishArt } from '../../components/DishArt'
import { PortionFacts, PrimaryButton, Simulated } from '../../components/ui'
import { getItem, getRestaurant, getSize } from '../../data'
import { accuracyLabel, openOrder, useStore } from '../../store/useStore'
import { TopBar } from './shared'

export default function PortionCheck() {
  const { orders, view, accuracy, ratePortion, setView } = useStore()
  const [photo, setPhoto] = useState(false)
  const order = openOrder({ orders, view })
  if (!order) return null
  const { lines } = order
  const restaurant = getRestaurant(getItem(lines[0].itemId).restaurantId)
  const answer = 'rounded-xl border-2 border-ink px-1 py-4 text-[15px] font-semibold hover:bg-mist'
  return (
    <>
      <TopBar title="Portion check" back="status" />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="relative grid h-52 grid-cols-1 place-items-center overflow-hidden bg-brand"><div className="absolute size-60 rounded-full bg-flame" /><div className="relative flex w-full items-center justify-center gap-2 px-4">
          {lines.map((l) => <DishArt key={l.itemId + l.size} item={getItem(l.itemId)} size={l.size} className="w-44 min-w-0 shrink" />)}</div></div>
        <div className="px-4 pt-5">
        <h2 className="font-extrabold tracking-tight text-[27px] leading-tight">Was it as described?</h2>
        {lines.map((l) => (
          <div key={l.itemId + l.size} className="pt-2">
            <p className="pb-2 text-[15px] text-muted">{getItem(l.itemId).name}, {l.size}{lines.length === 1 && ` from ${restaurant.name}`}</p>
            <PortionFacts facts={getSize(l.itemId, l.size).portionFacts} />
          </div>
        ))}
        {order.portionCheck && (
          <div role="status" className={`pop mt-6 rounded-2xl p-4 ${order.portionCheck === 'YES' ? 'bg-leaf-soft' : 'bg-brand-soft'}`}>
            <p className="text-lg font-semibold">{order.portionCheck === 'YES' ? 'Thanks for checking!' : 'Thanks, we’ve noted it.'}</p>
            <p className="pt-1 text-[15px]">{restaurant.name} is now <b>{accuracyLabel(accuracy[restaurant.id])} as described</b>.</p>
          </div>
        )}
        {order.portionCheck === 'LESS' && (
          <button disabled={photo} onClick={() => setPhoto(true)} className="mt-3 w-full rounded-xl border-2 border-dashed border-line py-5 text-[15px] text-muted hover:border-ink">
            {photo ? 'Sample photo attached ✓' : 'Add a photo (optional)'} <Simulated />
          </button>
        )}
        </div>
      </div>
      {order.status === 'COLLECTED' && (
        <div className="grid grid-cols-2 gap-3 border-t border-line p-4">
          <button className={answer} onClick={() => ratePortion(order.id, 'YES')}>Yes</button>
          <button className={answer} onClick={() => ratePortion(order.id, 'LESS')}>Less than shown</button>
        </div>
      )}
      {order.portionCheck && <div className="border-t border-line p-4"><PrimaryButton onClick={() => setView({ screen: 'home' })}>Done</PrimaryButton></div>}
    </>
  )
}
