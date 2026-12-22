import { useEffect, useRef, useState } from 'react'
import { useStore, type StudentScreen } from '../../store/useStore'
import Checkout from './Checkout'
import Home from './Home'
import Menu from './Menu'
import PortionCheck from './PortionCheck'
import Status from './Status'

const screens = { home: Home, menu: Menu, checkout: Checkout, status: Status, check: PortionCheck }
const depth: StudentScreen[] = ['home', 'menu', 'checkout', 'status', 'check']

export default function StudentApp() {
  const screen = useStore((s) => s.view.screen)
  const [shown, setShown] = useState({ screen, motion: '' })
  if (shown.screen !== screen) setShown({ screen, motion: depth.indexOf(screen) > depth.indexOf(shown.screen) ? 'forward' : 'back' })
  const Screen = screens[screen]
  // The button that was pressed is gone after a screen change, so keep keyboard users inside the phone.
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (shown.motion && document.activeElement === document.body) box.current?.focus({ preventScroll: true }) }, [screen, shown.motion])
  return <div key={screen} ref={box} tabIndex={-1} className={`flex outline-none min-h-0 flex-1 flex-col ${shown.motion}`}><Screen /></div>
}
