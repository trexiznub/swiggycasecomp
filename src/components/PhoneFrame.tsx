import type { ReactNode } from 'react'
import { formatTime } from '../store/clock'
import { useStore } from '../store/useStore'

export default function PhoneFrame({ children }: { children: ReactNode }) {
  const clock = useStore((s) => s.clock)
  const home = useStore((s) => s.view.screen === 'home')
  return (
    <div className="mx-auto flex h-[min(800px,calc(100dvh-124px))] max-sm:h-[calc(100dvh-156px)] min-h-[560px] w-full max-w-[388px] shrink-0 flex-col overflow-hidden rounded-[30px] border-[6px] sm:rounded-[38px] sm:border-[9px] border-ink bg-white shadow-[0_24px_50px_-18px_rgba(31,33,41,.35)]">
      <div className={`flex justify-between px-6 pt-2 pb-1 text-xs font-semibold ${home ? 'bg-brand text-white' : ''}`}>
        <span>{formatTime(clock)}</span><span className={home ? '' : 'text-muted'}>Student</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
