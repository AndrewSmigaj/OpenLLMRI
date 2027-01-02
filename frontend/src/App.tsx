import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import MUDApp from './pages/MUDApp'
import { MovedTo, MovedToRoom } from './pages/Moved'
import RoomPage from './pages/RoomPage'
import { HALL_PATH, OBSERVATORY_WAY, WORKSHOP_WAY } from './utils/rooms'
import './App.css'

// The pages inside the app's frame: every room of the institute at /rooms/<room id>. The app opens on
// the entrance hall, and so does an address nothing holds. The old Layers and Build pages' addresses
// lead to the observatory and the lens workshop (pages/Moved.tsx).
export const PAGES = (
  <>
    <Route index element={<MovedTo path={HALL_PATH} />} />
    <Route path="rooms/:roomId" element={<RoomPage />} />
    <Route path="rooms" element={<MovedTo path={HALL_PATH} />} />
    <Route path="institute" element={<MovedTo path={HALL_PATH} />} />
    <Route path={OBSERVATORY_WAY.slice(1)} element={<MovedToRoom opens="observatory" />} />
    <Route path={WORKSHOP_WAY.slice(1)} element={<MovedToRoom opens="workshop" />} />
    <Route path="*" element={<MovedTo path={HALL_PATH} />} />
  </>
)

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MUDApp />}>{PAGES}</Route>
      </Routes>
    </Router>
  )
}

export default App
