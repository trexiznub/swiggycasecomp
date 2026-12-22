import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { rupees } from '../../components/ui'
import { config, getHostel, getSize, seed } from '../../data'
import { breakEvenBatch, contributionPerOrder, itemsValue, normalTotal, riderCostPerOrder, savingShare } from '../../lib/economics'
import { accuracyLabel, useStore } from '../../store/useStore'

const INK = '#1f2129', MUTED = '#5f6270', LINE = '#dfe0e6', LEAF = '#0f7a55', ALERT = '#b3261e'
const tick = { fill: MUTED, fontSize: 13 }
/** "A" over "Lunch", so six labels fit on a phone. */
const SlotTick = ({ x, y, payload }: { x?: number | string; y?: number | string; payload?: { value: string } }) => {
  const [letter, meal] = (payload?.value ?? '').split(' ')
  return <text textAnchor="middle" fill={MUTED} fontSize={12}><tspan x={x} y={Number(y) + 10} fontWeight={700} fill={INK}>{letter}</tspan><tspan x={x} dy={15}>{meal}</tspan></text>
}

export default function Dashboard() {
  const { orders, slotStatus, accuracy } = useStore()
  const [picked, setPicked] = useState<number | null>(null)

  const batch = orders.filter((o) => o.slotId === seed.demo.slotId)
  const n = batch.length
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
  // Item value per order, so orders with more than one dish count correctly.
  const itemValue = mean(batch.map((o) => itemsValue(o.lines)))
  const campus = mean(batch.map((o) => o.total))
  const normal = mean(batch.map((o) => normalTotal(o.lines.reduce((sum, l) => sum + getSize(l.itemId, l.size).normalPrice * l.qty, 0), config)))
  const breakEven = breakEvenBatch(itemValue, config)
  const paysRider = Math.ceil(breakEven)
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
  const panel = 'min-w-0 rounded-3xl bg-white p-4 sm:p-6'
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-3xl bg-kitchen text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-5 sm:px-6">
        <h1 className="text-lg font-semibold">Campus batches, today</h1>
        <p className="rounded-md bg-peach px-2.5 py-1 text-sm font-semibold text-ink">All money figures are illustrative assumptions</p>
      </div>
      <p className="max-w-[24ch] px-4 pt-3 pb-5 sm:px-6 font-extrabold tracking-tight text-[clamp(24px,3.3vw,42px)] leading-[1.1] text-balance md:max-w-none">{n >= breakEven
        ? `The first ${paysRider} orders pay the rider. The other ${n - paysRider} earn.`
        : `Tonight’s batch needs ${paysRider - n} more to pay the rider.`}</p>

      <dl className="grid grid-cols-2 border-t border-kitchen-line md:grid-cols-5">
        {cards.map(([label, value, note]) => (
          <div key={label} className="border-kitchen-line px-4 py-4 not-last:border-r max-md:last:col-span-2 max-md:nth-[2n]:border-r-0 max-md:nth-[n+3]:border-t lg:px-6">
            <dt className="text-sm text-steam">{label}</dt>
            <dd className="pt-1 font-extrabold tracking-tight text-2xl leading-none lg:text-4xl">{value}</dd>
            <dd className="pt-1.5 text-sm text-steam">{note}</dd>
          </div>
        ))}
      </dl>
      </div>
      {uncollected.length > 0 && <p role="status" className="rounded-xl bg-alert-soft px-4 py-3 font-semibold text-alert">Uncollected: {uncollected.map((o) => `${o.pickupCode} (${o.studentName})`).join(', ')}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panel}>
          <h2 className="font-extrabold tracking-tight text-xl leading-tight">What batch size does to the economics</h2>
          <div className="flex items-center gap-4 pt-3">
            <label htmlFor="size" className="text-sm whitespace-nowrap">Orders per batch</label>
            <input id="size" type="range" min={3} max={30} value={size} onChange={(e) => setPicked(Number(e.target.value))} className="w-full accent-brand" />
            <output htmlFor="size" className="w-9 text-right font-extrabold tracking-tight text-2xl leading-none">{size}</output>
          </div>
          <div aria-hidden="true" className="grid gap-[3px] pt-3" style={{ gridTemplateColumns: 'repeat(30, minmax(0, 1fr))' }}>
            {Array.from({ length: 30 }, (_, i) => (
              <span key={i} className={`h-9 rounded-[4px] transition-colors ${i >= size ? 'bg-mist' : contribution < 0 ? 'bg-alert' : i < paysRider ? 'bg-brand' : 'bg-leaf'}`} />
            ))}
          </div>
          <p className="pt-1.5 text-sm text-muted">{contribution < 0 ? `${paysRider - size} more ${paysRider - size === 1 ? 'order' : 'orders'} needed to pay the rider` : <><b className="text-brand">{paysRider}</b> pay the rider, <b className="text-leaf">{size - paysRider}</b> earn</>}</p>
          <div className="flex flex-wrap gap-x-8 gap-y-1 pt-3">
            <p className="text-sm text-muted">Rider cost per order <b className="pl-1 font-extrabold tracking-tight text-xl text-ink">{rupees(riderCostPerOrder(size, config), 1)}</b></p>
            <p className="text-sm text-muted">Swiggy contribution <b className={`pl-1 font-extrabold tracking-tight text-xl ${contribution < 0 ? 'text-alert' : 'text-leaf'}`}>{rupees(contribution, 1)}</b></p>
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
          <h2 className="font-extrabold tracking-tight text-xl leading-tight">Orders per batch against break-even</h2>
          <p className="pt-1 text-sm text-muted">{weak.length ? <><b className="text-alert">Below break-even: {weak.map((s) => s.name).join(', ')}.</b> It is still delivered at the same student price.</> : 'Every batch covers its rider.'} Dashed line: break-even, {breakEven.toFixed(1)} orders. Letters are hostels.</p>
          <div className="h-72 pt-3 lg:h-[340px]">
            <ResponsiveContainer>
              <BarChart data={slots} margin={{ top: 20, right: 4, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={LINE} />
                <XAxis dataKey="name" tick={<SlotTick />} height={38} tickLine={false} axisLine={{ stroke: LINE }} interval={0} />
                <YAxis width={26} tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
                <Bar dataKey="orders" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
                  {slots.map((s) => <Cell key={s.name} fill={s.orders < breakEven ? ALERT : LEAF} />)}
                  <LabelList dataKey="orders" position="top" fill={INK} fontSize={14} fontWeight={600} />
                </Bar>
                <ReferenceLine y={breakEven} stroke={INK} strokeDasharray="5 4" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className={panel}>
        <h2 className="font-extrabold tracking-tight text-xl leading-tight">Portion accuracy by restaurant</h2>
        <table className="mt-2 w-full text-[15px]">
          <thead><tr className="text-left text-sm text-muted"><th className="py-1.5 font-medium">Restaurant</th><th className="hidden font-medium sm:table-cell">Cuisine</th><th className="text-right font-medium">Checks</th><th className="text-right font-medium">As described</th></tr></thead>
          <tbody>
            {[...seed.restaurants].sort((a, b) => accuracy[b.id].yes / accuracy[b.id].total - accuracy[a.id].yes / accuracy[a.id].total).map((r) => (
              <tr key={r.id} className="border-t border-line"><td className="py-2 font-semibold">{r.name}</td><td className="hidden text-muted sm:table-cell">{r.cuisine}</td><td className="text-right">{accuracy[r.id].total}</td><td className="pl-6 text-right font-semibold whitespace-nowrap"><span aria-hidden="true" className="mr-3 hidden h-2.5 w-[min(16vw,180px)] align-middle sm:inline-block overflow-hidden rounded-full bg-mist"><span className="block h-full rounded-full bg-leaf" style={{ width: `${(accuracy[r.id].yes / accuracy[r.id].total) * 100}%` }} /></span>{accuracyLabel(accuracy[r.id])}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
