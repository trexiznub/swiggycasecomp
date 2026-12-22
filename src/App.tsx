import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import DemoBar from './components/DemoBar'
import PhoneFrame from './components/PhoneFrame'
import { seed } from './data'
import Dashboard from './screens/ops/Dashboard'
import BatchConsole from './screens/restaurant/BatchConsole'
import StudentApp from './screens/student/StudentApp'

const Phone = () => <PhoneFrame><StudentApp /></PhoneFrame>
const RestaurantRoute = () => {
  const { id } = useParams()
  return seed.restaurants.some((r) => r.id === id) ? <BatchConsole key={id} initialId={id!} /> : <Navigate to="/" replace />
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBar />
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-5 py-4">
        <Routes>
          <Route path="/" element={
            <div className="grid items-start gap-6 lg:grid-cols-[388px_minmax(0,1fr)]">
              <Phone /><BatchConsole initialId={seed.demo.restaurantId} />
            </div>} />
          <Route path="/student" element={<Phone />} />
          <Route path="/restaurant/:id" element={<RestaurantRoute />} />
          <Route path="/ops" element={<Dashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="px-5 pb-3 text-center text-xs text-muted">
        Concept prototype for Swiggy Food for Thought 2.0 · simulated data · all prices are illustrative
      </footer>
    </div>
  )
}
