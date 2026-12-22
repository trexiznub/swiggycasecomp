import type { ReactNode } from 'react'
import type { Restaurant } from '../types'

export const rupees = (n: number, digits = 0) => `${n < 0 ? '−' : ''}₹${Math.abs(n).toFixed(digits)}`

export const Simulated = ({ dark = false }: { dark?: boolean }) => (
  <span className={`rounded border border-dashed px-1.5 text-xs whitespace-nowrap ${dark ? 'border-steam text-steam' : 'border-muted text-muted'}`}>Simulated</span>
)

export const VegMark = ({ isVeg }: { isVeg: boolean }) => (
  <span role="img" aria-label={isVeg ? 'Veg' : 'Non-veg'}
    className={`grid size-4 shrink-0 place-items-center border-2 ${isVeg ? 'border-leaf' : 'border-alert'}`}>
    <span className={`size-1.5 rounded-full ${isVeg ? 'bg-leaf' : 'bg-alert'}`} />
  </span>
)

/** The measured contents of a meal, laid out like a pack label. */
export const PortionFacts = ({ facts }: { facts: string }) => (
  <dl aria-label="Portion Facts" className="flex flex-wrap border-y-2 border-ink">
    {facts.split(', ').map((part) => (
      <dd key={part} className="mr-2.5 border-r border-line py-1 pr-2.5 font-ticket text-base leading-tight font-medium last:mr-0 last:border-0">{part}</dd>
    ))}
  </dl>
)

export const SourceBadge = ({ source }: { source: Restaurant['source'] }) =>
  source === 'swiggy-mcp' ? <span className="rounded bg-mist px-1.5 text-xs text-muted">Restaurant data: Swiggy Food MCP</span> : null

export const PrimaryButton = ({ children, ...props }: { children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...props} className="w-full rounded-xl bg-brand px-4 py-3.5 text-base font-semibold text-white transition-transform hover:bg-brand-deep active:scale-[.98] disabled:bg-line disabled:text-muted">{children}</button>
)
