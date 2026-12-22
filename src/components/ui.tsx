import type { ReactNode } from 'react'
import type { Restaurant } from '../types'

export const rupees = (n: number, digits = 0) => `${n < 0 ? '−' : ''}₹${Math.abs(n).toFixed(digits)}`

export const Simulated = ({ dark = false }: { dark?: boolean }) => (
  <span className={`rounded border border-dashed px-1.5 text-xs whitespace-nowrap ${dark ? 'border-steam text-steam' : 'border-muted text-muted'}`}>Simulated</span>
)

export const VegMark = ({ isVeg }: { isVeg: boolean }) => (
  <span role="img" aria-label={isVeg ? 'Veg' : 'Non-veg'}
    className={`grid size-4 shrink-0 place-items-center rounded-[4px] border-[1.5px] ${isVeg ? 'border-leaf' : 'border-alert'}`}>
    <span className={`size-1.5 rounded-full ${isVeg ? 'bg-leaf' : 'bg-alert'}`} />
  </span>
)

/** The measured contents of a meal. */
export const PortionFacts = ({ facts }: { facts: string }) => (
  <dl aria-label="Portion Facts" className="flex flex-wrap">
    {facts.split(', ').map((part) => (
      <dd key={part} className="text-[15px] leading-snug font-bold not-last:after:px-1.5 not-last:after:font-normal not-last:after:text-muted not-last:after:content-['·']">{part}</dd>
    ))}
  </dl>
)

export const SourceBadge = ({ source }: { source: Restaurant['source'] }) =>
  source === 'swiggy-mcp' ? <span className="rounded bg-mist px-1.5 text-xs text-muted">Restaurant data: Swiggy Food MCP</span> : null

export const PrimaryButton = ({ children, ...props }: { children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...props} className="w-full rounded-2xl bg-flame px-4 py-3 text-[19px] font-bold text-white transition-transform hover:bg-brand active:scale-[.98] disabled:bg-line disabled:text-muted">{children}</button>
)
