import { useState } from 'react'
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
  return <div key={screen} className={`flex min-h-0 flex-1 flex-col ${shown.motion}`}><Screen /></div>
}
