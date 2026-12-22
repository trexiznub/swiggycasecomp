import type { ReactNode } from 'react'
import type { MenuItem, SizeLabel } from '../types'

/**
 * Top-down dish drawings built from Portion Facts, so what is drawn is what is promised:
 * 6 momos for Regular, 10 for Large. Only draw things the facts mention.
 */
const SHADE = 'rgba(40,16,0,.2)'
const count = (facts: string, what: RegExp) => Number(facts.match(new RegExp(`(\\d+) (?:${what.source})`))?.[1] ?? 0)
const ring = (n: number, r: number, cx: number, cy: number, from = -90) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((from + (360 / n) * i) * Math.PI) / 180
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const
  })
/** Fixed scatter (golden angle), so a dish looks the same on every render. */
const scatter = (n: number, r: number, cx: number, cy: number, skip = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i + skip) * 2.39996, d = r * Math.sqrt((i + 0.5) / n)
    return [cx + d * Math.cos(a), cy + d * Math.sin(a), (i * 67) % 180] as const
  })

const Disc = ({ x, y, r, fill, edge }: { x: number; y: number; r: number; fill: string; edge: string }) => (
  <>
    <circle cx={x + 3} cy={y + 5} r={r} fill={SHADE} />
    <circle cx={x} cy={y} r={r} fill={edge} />
    <circle cx={x} cy={y} r={r - Math.max(3, r * 0.1)} fill={fill} />
  </>
)
const Cup = ({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) => (
  <>
    <Disc x={x} y={y} r={r} fill={fill} edge="#fff" />
    <path d={`M${x - r * 0.5} ${y - r * 0.2}a${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.5} ${-r * 0.35}`} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2.5" strokeLinecap="round" />
  </>
)
const Momo = ({ x, y, r, fill, fold, turn }: { x: number; y: number; r: number; fill: string; fold: string; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <circle cx="2" cy="3" r={r} fill={SHADE} />
    <circle r={r} fill={fill} />
    {ring(9, r * 0.86, 0, 0).map(([a, b], i) => (
      <path key={i} d={`M${a} ${b}Q${a * 0.45 - b * 0.3} ${b * 0.45 + a * 0.3} 0 0`} fill="none" stroke={fold} strokeWidth={r * 0.13} strokeLinecap="round" />
    ))}
    <circle r={r * 0.2} fill={fold} />
  </g>
)
const Grains = ({ x, y, r, n, colors }: { x: number; y: number; r: number; n: number; colors: string[] }) => (
  <>{scatter(n, r, x, y).map(([a, b, t], i) => (
    <rect key={i} x={a - 3.4} y={b - 1.2} width="6.8" height="2.4" rx="1.2" fill={colors[i % colors.length]} transform={`rotate(${t} ${a} ${b})`} />
  ))}</>
)
const Cubes = ({ at, fill = '#fff6dc', s = 11 }: { at: readonly (readonly [number, number])[]; fill?: string; s?: number }) => (
  <>{at.map(([x, y], i) => (
    <g key={i} transform={`rotate(${i * 31} ${x} ${y})`}>
      <rect x={x - s / 2 + 1.5} y={y - s / 2 + 2.5} width={s} height={s} rx="2.5" fill={SHADE} />
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx="2.5" fill={fill} />
      <path d={`M${x - s / 3} ${y + s / 5}h${s / 1.6}`} stroke="#c9651b" strokeWidth="2" strokeLinecap="round" />
    </g>
  ))}</>
)
const Egg = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <ellipse cx="2" cy="3" rx="15" ry="11.5" fill={SHADE} /><ellipse rx="15" ry="11.5" fill="#fffdf5" /><circle cx="1.5" r="6.6" fill="#f7a71c" />
  </g>
)
const Chicken = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M-15 4C-17-9-3-15 7-8c5 3 8 6 14 7l0 6c-7 0-10 3-15 6-9 5-20 2-21-7Z" fill={SHADE} transform="translate(2 4)" />
    <path d="M14-2.5l11-1.5a3.2 3.2 0 1 1 1 5l-12 1.5Z" fill="#fff3df" />
    <path d="M-15 4C-17-9-3-15 7-8c5 3 8 6 11 7l0 5c-5 1-8 4-12 7-9 5-20 2-21-7Z" fill="#a8451a" />
    <path d="M-9-1c2-5 8-7 13-4" fill="none" stroke="#e08a3f" strokeWidth="3" strokeLinecap="round" />
  </g>
)
const Bits = ({ x, y, r, n, colors, s = 4 }: { x: number; y: number; r: number; n: number; colors: string[]; s?: number }) => (
  <>{scatter(n, r, x, y, 5).map(([a, b, t], i) => (
    <ellipse key={i} cx={a} cy={b} rx={s} ry={s * 0.62} fill={colors[i % colors.length]} transform={`rotate(${t} ${a} ${b})`} />
  ))}</>
)
/** Bowl contents split into equal wedges. */
const Wedges = ({ r, fills }: { r: number; fills: string[] }) => (
  <>{fills.map((fill, i) => {
    const [a, b] = [i, i + 1].map((k) => ((k * 360) / fills.length - 120) * (Math.PI / 180))
    const p = (t: number) => `${80 + r * Math.cos(t)} ${80 + r * Math.sin(t)}`
    return <path key={fill} d={`M80 80L${p(a)}A${r} ${r} 0 0 1 ${p(b)}Z`} fill={fill} />
  })}</>
)

const GREENS = ['#2f8f4e', '#57ad4f', '#1f7440']
const VEG = ['#e2541c', '#2f8f4e', '#f3c13a']

const momos = (facts: string, fill: string, fold: string): ReactNode => {
  const n = count(facts, /pieces/), many = n > 6
  const spots = many ? [...ring(n - 2, 41, 72, 72), [58, 72] as const, [86, 72] as const] : [...ring(n - 1, 34, 72, 72), [72, 72] as const]
  return (
    <>
      <circle cx="75" cy="78" r="66" fill={SHADE} />
      <circle cx="72" cy="72" r="66" fill="#b9772f" /><circle cx="72" cy="72" r="62" fill="#dda457" /><circle cx="72" cy="72" r="56" fill="#f3d49a" />
      {[-36, -18, 0, 18, 36].map((d) => <path key={d} d={`M${72 - Math.sqrt(3136 - d * d)} ${72 + d}H${72 + Math.sqrt(3136 - d * d)}`} stroke="#dfb46d" strokeWidth="3" />)}
      {spots.map(([x, y], i) => <Momo key={i} x={x} y={y} r={many ? 13.2 : 16.5} fill={fill} fold={fold} turn={i * 40} />)}
      <Cup x={135} y={121} r={19} fill="#d62f17" />
      {count(facts, /dips?/) > 1 && <Cup x={101} y={141} r={16} fill="#d62f17" />}
    </>
  )
}
const biryani = (facts: string, big: boolean, top: ReactNode) => (
  <>
    <Disc x={74} y={74} r={big ? 69 : 63} fill="#f0a92b" edge="#7c3a18" />
    <Grains x={74} y={74} r={big ? 57 : 51} n={big ? 120 : 96} colors={['#fff4d6', '#ffd564', '#fffaf0', '#e9821c']} />
    {top}
    <Bits x={74} y={74} r={48} n={9} colors={GREENS} s={3.2} />
    {/raita/.test(facts) && <Cup x={135} y={131} r={big ? 23 : 19} fill="#eadfc0" />}
  </>
)
const roll = (inside: ReactNode) => (
  <g transform="rotate(-38 80 80)">
    <rect x="13" y="59" width="140" height="50" rx="24" fill={SHADE} />
    <rect x="10" y="53" width="140" height="50" rx="24" fill="#e2a24c" />
    <rect x="16" y="58" width="120" height="14" rx="7" fill="#f3c47d" />
    {[[60, 82], [76, 66], [84, 90], [98, 78]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="6" ry="3.5" fill="#b8691f" />)}
    <ellipse cx="136" cy="78" rx="17" ry="25" fill="#fbe3b4" /><ellipse cx="137" cy="78" rx="13" ry="20" fill="#5da046" />
    {inside}
    <path d="M10 78a24 25 0 0 1 24-25H78l-8 12 8 13-8 12 8 13H34A24 25 0 0 1 10 78Z" fill="#fff" />
    <path d="M22 66h40M22 78h34M22 90h40" stroke="#ff8a4c" strokeWidth="5" strokeLinecap="round" />
  </g>
)
const bowl = (big: boolean, inside: ReactNode, edge = '#24483a') => (
  <g transform={big ? undefined : 'translate(5 5) scale(.94)'}><Disc x={80} y={80} r={71} fill="#fff" edge={edge} />{inside}</g>
)

function draw(id: string, facts: string, big: boolean): ReactNode {
  switch (id) {
    case 'momo-steam': return momos(facts, '#fffaf0', '#dcc7a0')
    case 'momo-chicken': return momos(facts, '#fbe9cf', '#cf9f68')
    case 'momo-fried': return momos(facts, '#eda23f', '#a95a17')
    case 'biryani-chicken': return biryani(facts, big, ring(count(facts, /chicken/), 27, 74, 74, 200).map(([x, y], i) => <Chicken key={i} x={x} y={y} turn={i * 120 - 20} />))
    case 'biryani-egg': return biryani(facts, big, ring(count(facts, /eggs?/), 27, 74, 74, 200).map(([x, y], i) => <Egg key={i} x={x} y={y} turn={i * 75 - 25} />))
    case 'biryani-veg': return biryani(facts, big, <Bits x={74} y={74} r={46} n={big ? 20 : 14} colors={VEG} s={6} />)
    case 'thali-veg':
    case 'thali-paneer': {
      const rotis = count(facts, /rotis/)
      return (
        <>
          <Disc x={80} y={80} r={74} fill="#e6ecef" edge="#aebbc2" />
          {Array.from({ length: rotis }, (_, i) => (
            <g key={i} transform={`translate(${rotis > 3 ? 36 + i * 17 : 46 + i * 11} ${rotis > 3 ? 56 - i * 6 : 50 + (i % 2) * 5}) scale(${rotis > 3 ? 0.8 : 1})`}>
              <circle cx="1.5" cy="3" r="25" fill={SHADE} /><circle r="25" fill="#ecc07c" />
              {[[-9, -6], [6, 4], [-3, 11], [9, -10]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#b9762f" />)}
            </g>
          ))}
          <circle cx="52" cy="111" r={big ? 28 : 24} fill="#fff" /><Grains x={52} y={111} r={big ? 23 : 19} n={big ? 34 : 26} colors={['#f0e2c2', '#fff', '#e4d3ab']} />
          <Cup x={111} y={113} r={big ? 25 : 22} fill="#efa51d" />
          {/paneer/.test(facts) && <><circle cx="122" cy="68" r="21" fill="#c8421a" /><Cubes at={ring(big ? 5 : 4, 10, 122, 68)} s={10} /></>}
        </>
      )
    }
    case 'roll-paneer': return roll(<Cubes at={[[132, 66], [142, 70], [134, 78], [143, 82], [133, 90], [141, 94]]} s={9} />)
    case 'roll-chicken': return roll(<Bits x={137} y={78} r={14} n={9} colors={['#a8451a', '#c9651b', '#8d3512']} s={5.5} />)
    case 'roll-egg': return roll(<>{[68, 88].map((y) => <g key={y}><ellipse cx="137" cy={y} rx="10" ry="8.5" fill="#fffdf5" /><circle cx="137" cy={y} r="4.5" fill="#f7a71c" /></g>)}</>)
    case 'bowl-rajma': return bowl(big, <><Wedges r={63} fills={['#fff8e8', '#8f2b16']} /><Grains x={104} y={66} r={24} n={34} colors={['#f0e2c2', '#fff', '#e4d3ab']} /><Bits x={56} y={94} r={26} n={22} colors={['#5f150b', '#b8452a']} s={6} /></>)
    case 'bowl-butterchicken': return bowl(big, <><Wedges r={63} fills={['#fff8e8', '#ee7420']} /><Grains x={104} y={66} r={24} n={34} colors={['#f0e2c2', '#fff', '#e4d3ab']} /><Bits x={56} y={94} r={24} n={big ? 11 : 8} colors={['#b34d14', '#c9601d']} s={9} /><path d="M34 92q14-12 24 0t22 4" fill="none" stroke="#fff3df" strokeWidth="3" strokeLinecap="round" /></>)
    case 'dosa-masala': return (
      <>
        <Disc x={80} y={80} r={74} fill="#fff" edge="#dfe5df" />
        <g transform="rotate(-24 80 70)">
          <rect x="4" y="50" width="152" height="42" rx="21" fill={SHADE} /><rect x="2" y="44" width="156" height="42" rx="21" fill="#dc8a2a" />
          <path d="M18 54H142" stroke="#f4bd62" strokeWidth="8" strokeLinecap="round" /><path d="M26 74q14-6 28 0t28 0 28 0 28 0" fill="none" stroke="#a9590f" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="154" cy="65" rx="7" ry="17" fill="#f3cf4a" />
        </g>
        <Cup x={104} y={122} r={24} fill="#d9601a" />
      </>)
    case 'idli-vada': return (
      <>
        <Disc x={80} y={80} r={74} fill="#2f8f4e" edge="#1f7440" /><path d="M80 14V146M80 40l36-14M80 70l50-18M80 100l50-16M80 50 40 34M80 80 26 62" stroke="#57ad4f" strokeWidth="2.5" />
        {ring(count(facts, /idlis/), 25, 58, 66).map(([x, y], i) => <g key={i}><circle cx={x + 2} cy={y + 4} r="20" fill={SHADE} /><circle cx={x} cy={y} r="20" fill="#f1ebdc" /><circle cx={x - 1} cy={y - 2} r="16" fill="#fffdf6" /></g>)}
        <circle cx="118" cy="69" r="20" fill={SHADE} /><circle cx="116" cy="65" r="20" fill="#b8661c" /><circle cx="115" cy="63" r="15" fill="#d98a33" /><circle cx="116" cy="65" r="6" fill="#2f8f4e" />
        <Cup x={96} y={119} r={24} fill="#d9601a" />
      </>)
    case 'curd-rice': return bowl(true, <><Grains x={80} y={80} r={56} n={90} colors={['#f1ead8', '#e8dfc8', '#fff']} /><Bits x={80} y={80} r={46} n={10} colors={['#2f8f4e', '#3a2a1c']} s={3} /><circle cx="104" cy="60" r="13" fill="#b5260f" /><circle cx="101" cy="57" r="5" fill="#e4562c" /></>, '#c4682a')
    case 'noodles-veg': return bowl(true, <><circle cx="80" cy="80" r="63" fill="#e39a35" />{[12, 21, 30, 39, 48, 56].map((r, i) => <circle key={r} cx={80 + (i % 2) * 5} cy={80 - (i % 3) * 3} r={r} fill="none" stroke={i % 2 ? '#ffdb8a' : '#f7c25c'} strokeWidth="5" strokeDasharray={`${r * 1.7} ${r * 0.5}`} strokeLinecap="round" />)}<Bits x={80} y={80} r={50} n={18} colors={VEG} s={6} /></>, '#a3211a')
    case 'rice-chicken': return bowl(true, <><circle cx="80" cy="80" r="63" fill="#eec174" /><Grains x={80} y={80} r={56} n={100} colors={['#fff4d6', '#f9dc9c', '#d99a3c']} /><Bits x={80} y={80} r={48} n={10} colors={['#a8451a', '#c9651b']} s={8} /><Bits x={76} y={84} r={50} n={9} colors={['#ffd23f']} s={6} /></>, '#a3211a')
    case 'bowl-sprout': return bowl(true, <><Wedges r={63} fills={['#c9d98a', '#ffe7b0', '#4c9f49']} /><Bits x={96} y={48} r={24} n={20} colors={['#7c9a35', '#eef3c6']} s={4.5} /><Cubes at={ring(5, 15, 88, 112)} /><Bits x={45} y={78} r={22} n={12} colors={['#e2341c', '#a7d46f', '#1f7440']} s={6} /></>)
    case 'bowl-grill': return bowl(true, <><Wedges r={63} fills={['#f6dfb8', '#a9713b', '#4c9f49']} />{[36, 50, 64].map((y) => <g key={y} transform={`rotate(24 98 ${y})`}><rect x="76" y={y - 5} width="44" height="11" rx="5.5" fill="#c06a28" /><path d={`M86 ${y - 4}v9M97 ${y - 4}v9M108 ${y - 4}v9`} stroke="#6e3210" strokeWidth="2.5" /></g>)}<Grains x={88} y={112} r={22} n={32} colors={['#d9a869', '#8a5626']} /><Bits x={45} y={78} r={22} n={12} colors={['#e2341c', '#a7d46f', '#1f7440']} s={6} /></>)
    default: return <Disc x={80} y={80} r={70} fill="#fff" edge="#dfe5df" />
  }
}

/** Decorative: the same facts are always printed beside it. */
export const DishArt = ({ item, size, className = '' }: { item: MenuItem; size: SizeLabel; className?: string }) => {
  const facts = (item.sizes.find((s) => s.label === size) ?? item.sizes[0]).portionFacts
  return <svg viewBox="0 0 160 160" aria-hidden="true" className={className}>{draw(item.id, facts, size === 'Large')}</svg>
}

export const Steam = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 90 70" aria-hidden="true" className={className} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round">
    {[16, 45, 74].map((x, i) => <path key={x} className="steam" style={{ animationDelay: `${i * 0.7}s` }} d={`M${x} 62c-12-14 12-22 0-36s6-16 2-20`} />)}
  </svg>
)
