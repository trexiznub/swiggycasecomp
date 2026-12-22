import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import DemoBar from './components/DemoBar'
import PhoneFrame from './components/PhoneFrame'
import { seed } from './data'
import Credits from './screens/Credits'
import Dashboard from './screens/ops/Dashboard'
import BatchConsole from './screens/restaurant/BatchConsole'
import StudentApp from './screens/student/StudentApp'
import { useStore } from './store/useStore'

const Phone = () => <PhoneFrame><StudentApp /></PhoneFrame>
const RestaurantRoute = () => {
  const { id } = useParams()
  const run = useStore((s) => s.run)
  return seed.restaurants.some((r) => r.id === id) ? <BatchConsole key={`${id} ${run}`} initialId={id!} /> : <Navigate to="/" replace />
}

export default function App() {
  const { pathname } = useLocation()
  const run = useStore((s) => s.run)
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBar />
      <main key={pathname} className="rise mx-auto w-full max-w-[1360px] flex-1 px-3 py-4 sm:px-5">
        <Routes>
          <Route path="/" element={
            <div className="grid items-start gap-4 lg:gap-6 md:grid-cols-[minmax(300px,340px)_minmax(0,1fr)] lg:grid-cols-[388px_minmax(0,1fr)]">
              <Phone /><BatchConsole key={run} initialId={seed.demo.restaurantId} />
            </div>} />
          <Route path="/student" element={<Phone />} />
          <Route path="/restaurant/:id" element={<RestaurantRoute />} />
          <Route path="/ops" element={<Dashboard key={run} />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="px-5 pb-3 text-center text-xs text-ink/75">
        Concept prototype for Swiggy Food for Thought 2.0 · simulated data · all prices are illustrative · <Link to="/credits" className="underline underline-offset-2">Photo credits</Link>
      </footer>
    </div>
  )
}
