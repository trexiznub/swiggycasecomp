import { useStore } from '../../store/useStore'
import Checkout from './Checkout'
import Home from './Home'
import Menu from './Menu'
import PortionCheck from './PortionCheck'
import Status from './Status'

export default function StudentApp() {
  const screen = useStore((s) => s.view.screen)
  switch (screen) {
    case 'menu': return <Menu />
    case 'checkout': return <Checkout />
    case 'status': return <Status />
    case 'check': return <PortionCheck />
    default: return <Home />
  }
}
