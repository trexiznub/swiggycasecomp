import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { rupees } from '../../components/ui'
import { config, getHostel, getSize, seed } from '../../data'
import { breakEvenBatch, contributionPerOrder, normalTotal, riderCostPerOrder, savingShare } from '../../lib/economics'
import { accuracyLabel, useStore } from '../../store/useStore'

const INK = '#17211c', MUTED = '#59655e', LINE = '#d8ded9', LEAF = '#14704a', ALERT = '#b3261e'
const tick = { fill: MUTED, fontSize: 13 }

export default function Dashboard() {
  const { orders, slotStatus, accuracy } = useStore()
  const [picked, setPicked] = useState<number | null>(null)

  const batch = orders.filter((o) => o.slotId === seed.demo.slotId)
  const n = batch.length
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
  // Item value per order, so orders with more than one plate count correctly.
  const itemValue = mean(batch.map((o) => o.lockedItemPrice * o.qty))
  const campus = mean(batch.map((o) => o.total))
  const normal = mean(batch.map((o) => normalTotal(getSize(o.itemId, o.size).normalPrice * o.qty, config)))
  const breakEven = breakEvenBatch(itemValue, config)
  const uncollected = batch.filter((o) => o.isDemoUser && o.status === 'AT_PICKUP' && slotStatus[o.slotId] === 'CLOSED')

  const size = picked ?? Math.min(30, n)
  const contribution = contributionPerOrder(itemValue, size, config)
  const curve = Array.from({ length: 28 }, (_, i) => ({ n: i + 3, value: contributionPerOrder(itemValue, i + 3, config) }))
  const slots = seed.slots.map((s) => ({
    name: `${getHostel(s.hostelId).letter} ${s.name}`,
    orders: s.backgroundOrders + orders.filter((o) => o.slotId === s.id).length,
  }))
  const weak = slots.filter((s) => s.orders < breakEven)

  const cards = [
    ['Orders in tonight’s batch', String(n), 'Hostel B, dinner'],
    ['Break-even batch size', breakEven.toFixed(1), 'orders to cover the rider'],
    ['Rider cost per order', rupees(riderCostPerOrder(n, config), 1), `${rupees(config.riderCostSingle)} for a normal single order`],
    ['Average student price', rupees(campus), `${rupees(normal)} ordered normally, ${Math.round(savingShare(campus, normal) * 100)}% saved`],
    ['Swiggy contribution per order', rupees(contributionPerOrder(itemValue, n, config), 1), 'after paying the rider'],
  ]
  const panel = 'rounded-2xl bg-white p-5'
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold">Campus batches, today</h1>
        <p className="rounded-md bg-turmeric/40 px-2.5 py-1 text-sm font-semibold">All money figures are illustrative assumptions</p>
      </div>

      <dl className="grid grid-cols-2 overflow-hidden rounded-2xl bg-white md:grid-cols-5">
        {cards.map(([label, value, note]) => (
          <div key={label} className="border-line p-4 not-last:border-r">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="pt-1 font-ticket text-[42px] leading-none font-semibold">{value}</dd>
            <dd className="pt-1.5 text-sm text-muted">{note}</dd>
          </div>
        ))}
      </dl>
      {uncollected.length > 0 && <p role="status" className="rounded-xl bg-alert-soft px-4 py-3 font-semibold text-alert">Uncollected: {uncollected.map((o) => `${o.pickupCode} (${o.studentName})`).join(', ')}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panel}>
          <h2 className="text-lg font-semibold">What batch size does to the economics</h2>
          <div className="flex items-center gap-4 pt-3">
            <label htmlFor="size" className="text-sm whitespace-nowrap">Orders per batch</label>
            <input id="size" type="range" min={3} max={30} value={size} onChange={(e) => setPicked(Number(e.target.value))} className="w-full accent-brand" />
            <output htmlFor="size" className="w-9 text-right font-ticket text-4xl leading-none font-semibold">{size}</output>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-1 pt-3">
            <p className="text-sm text-muted">Rider cost per order <b className="pl-1 font-ticket text-2xl text-ink">{rupees(riderCostPerOrder(size, config), 1)}</b></p>
            <p className="text-sm text-muted">Swiggy contribution <b className={`pl-1 font-ticket text-2xl ${contribution < 0 ? 'text-alert' : 'text-leaf'}`}>{rupees(contribution, 1)}</b></p>
          </div>
          <div className="h-56 pt-2">
            <ResponsiveContainer>
              <LineChart data={curve} margin={{ top: 12, right: 14, bottom: 18, left: 0 }}>
                <CartesianGrid vertical={false} stroke={LINE} />
                <XAxis dataKey="n" type="number" domain={[3, 30]} ticks={[3, 5, 10, 15, 20, 25, 30]} tick={tick} tickLine={false} axisLine={false} label={{ value: 'Orders per batch', position: 'insideBottom', offset: -12, fill: MUTED, fontSize: 13 }} />
                <YAxis width={48} tick={tick} tickLine={false} axisLine={false} tickFormatter={(v: number) => rupees(v)} />
                <ReferenceLine y={0} stroke={INK} />
                <ReferenceLine x={breakEven} stroke={MUTED} strokeDasharray="4 4" label={{ value: 'Break-even', position: 'insideBottomLeft', fill: MUTED, fontSize: 13 }} />
                <Line dataKey="value" stroke={LEAF} strokeWidth={2.5} dot={false} isAnimationActive={false} />
                <ReferenceDot x={size} y={contribution} r={7} fill={contribution < 0 ? ALERT : LEAF} stroke="#fff" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={panel}>
          <h2 className="text-lg font-semibold">Orders per batch against break-even</h2>
          <p className="pt-1 text-sm text-muted">{weak.length ? <><b className="text-alert">Below break-even: {weak.map((s) => s.name).join(', ')}.</b> It is still delivered at the same student price.</> : 'Every batch covers its rider.'}</p>
          <div className="h-72 pt-3">
            <ResponsiveContainer>
              <BarChart data={slots} margin={{ top: 20, right: 78, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={LINE} />
                <XAxis dataKey="name" tick={tick} tickLine={false} axisLine={{ stroke: LINE }} interval={0} />
                <YAxis width={30} tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
                <Bar dataKey="orders" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
                  {slots.map((s) => <Cell key={s.name} fill={s.orders < breakEven ? ALERT : LEAF} />)}
                  <LabelList dataKey="orders" position="top" fill={INK} fontSize={14} fontWeight={600} />
                </Bar>
                <ReferenceLine y={breakEven} stroke={INK} strokeDasharray="5 4" label={{ value: 'Break-even', position: 'right', fill: INK, fontSize: 13 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className={panel}>
        <h2 className="text-lg font-semibold">Portion accuracy by restaurant</h2>
        <table className="mt-2 w-full text-[15px]">
          <thead><tr className="text-left text-sm text-muted"><th className="py-1.5 font-medium">Restaurant</th><th className="font-medium">Cuisine</th><th className="text-right font-medium">Checks</th><th className="text-right font-medium">As described</th></tr></thead>
          <tbody>
            {[...seed.restaurants].sort((a, b) => accuracy[b.id].yes / accuracy[b.id].total - accuracy[a.id].yes / accuracy[a.id].total).map((r) => (
              <tr key={r.id} className="border-t border-line"><td className="py-2 font-semibold">{r.name}</td><td className="text-muted">{r.cuisine}</td><td className="text-right">{accuracy[r.id].total}</td><td className="text-right font-semibold">{accuracyLabel(accuracy[r.id])}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
