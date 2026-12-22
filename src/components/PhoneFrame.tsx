import type { ReactNode } from 'react'
import { formatTime } from '../store/clock'
import { useStore } from '../store/useStore'

export default function PhoneFrame({ children }: { children: ReactNode }) {
  const clock = useStore((s) => s.clock)
  return (
    <div className="mx-auto flex h-[min(800px,calc(100vh-124px))] min-h-[560px] w-full max-w-[388px] shrink-0 flex-col overflow-hidden rounded-[38px] border-[9px] border-ink bg-white">
      <div className="flex justify-between px-6 pt-2 pb-1 text-xs font-semibold">
        <span>{formatTime(clock)}</span><span className="text-muted">Student</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
