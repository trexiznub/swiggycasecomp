import type { OrderStatus } from '../types'

const spot: Record<OrderStatus, number> = { PLACED: 92, BATCH_LOCKED: 92, PICKED_UP: 172, AT_PICKUP: 236, COLLECTED: 236, RATED: 236 }

/** The order's trip from kitchen to hostel gate. The rider moves when the order's status does. */
export default function RouteScene({ status, letter }: { status: OrderStatus; letter: string }) {
  const cooking = status === 'BATCH_LOCKED'
  const night = status !== 'PLACED'
  return (
    <svg viewBox="0 0 370 168" aria-hidden="true" className="block w-full">
      <rect width="370" height="168" fill={night ? '#2c2f3a' : '#ffd9c2'} style={{ transition: 'fill .8s' }} />
      <circle cx="196" cy={night ? 36 : 104} r={night ? 15 : 34} fill={night ? '#fff' : '#ff8a4c'} style={{ transition: 'all .8s' }} />
      {night && [[130, 22], [158, 52], [232, 24], [250, 58], [112, 50], [30, 18], [350, 14]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#fff" />)}
      <path d="M96 138V104h18V90h22v18h16V96h20v14h22V94h18v16h20V100h22v38Z" fill={night ? '#3d4150' : '#ffbd98'} style={{ transition: 'fill .8s' }} />
      {/* kitchen */}
      <rect x="10" y="62" width="82" height="78" fill="#fff7f1" /><rect x="18" y="92" width="42" height="34" rx="2" fill={night ? '#ffb27f' : '#8a4a24'} />
      <path d="M22 126v-9h9v9M36 126v-14h9v14M49 126v-7h7v7" fill="#7c3a18" />
      <rect x="66" y="92" width="19" height="48" rx="2" fill="#7c3a18" />
      <path d="M4 62h94l-6 20H10Z" fill="#ff5200" />{[21, 53].map((x) => <path key={x} d={`M${x} 62h16l1 20h-16Z`} fill="#fff" />)}
      {cooking && <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">{[28, 42, 56].map((x, i) => <path key={x} className="steam" style={{ animationDelay: `${i * 0.5}s` }} d={`M${x} 54c-7-8 7-13 0-22s4-9 1-12`} />)}</g>}
      {/* hostel */}
      <rect x="290" y="30" width="76" height="110" fill="#f4ede8" /><rect x="284" y="24" width="86" height="9" fill="#b03600" />
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={298 + c * 23} y={42 + r * 23} width="14" height="14" rx="1.5" fill={night && (r + c * 2) % 3 !== 1 ? '#ffb27f' : '#8b8f9d'} />))}
      <rect x="318" y="114" width="22" height="26" fill="#7c3a18" />
      <path d="M262 140V92M284 140V92" stroke="#fff7f1" strokeWidth="5" /><rect x="249" y="80" width="48" height="17" rx="4" fill="#d64300" />
      <text x="273" y="93" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#fff" fontFamily="Hanken Grotesk Variable, sans-serif">Gate {letter}</text>
      {/* road */}
      <rect y="138" width="370" height="30" fill="#17181e" /><path d="M8 154H362" stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" strokeDasharray="14 12" />
      {/* rider */}
      <g style={{ transform: `translate(${spot[status]}px, 0)`, transition: 'transform 1.4s cubic-bezier(.45,0,.2,1)' }}>
        <ellipse cx="25" cy="154" rx="30" ry="3" fill="rgba(0,0,0,.35)" />
        <circle cx="9" cy="146" r="7.5" fill="#10151c" /><circle cx="9" cy="146" r="3" fill="#cfd6dd" /><circle cx="43" cy="146" r="7.5" fill="#10151c" /><circle cx="43" cy="146" r="3" fill="#cfd6dd" />
        <path d="M2 140q2-10 14-10h6l4 8h8l4-20 5-1-1 22 5 4H4Z" fill="#fff" />
        <path d="M37 116h10" stroke="#10151c" strokeWidth="3" strokeLinecap="round" />
        <rect x="-5" y="106" width="21" height="22" rx="3" fill="#ff5200" /><path d="M-5 113h21" stroke="#b03600" strokeWidth="2" />
        <path d="M20 131l2-19q7-4 11 1l1 8 7-3" fill="none" stroke="#d64300" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 132h9l1 8" fill="none" stroke="#3d4150" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="28" cy="99" r="8" fill="#ff5200" /><path d="M29 99h8" stroke="#10151c" strokeWidth="5" />
      </g>
    </svg>
  )
}
