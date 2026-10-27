import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import MUDApp from './pages/MUDApp'
import LayersWorkspace from './pages/LayersWorkspace'
import BuildWorkspace from './pages/BuildWorkspace'
import RoomPage from './pages/RoomPage'
import { HALL_PATH } from './utils/rooms'
import './App.css'

// An address that moved, keeping the view it names
function MovedTo({ path }: { path: string }) {
  const { search } = useLocation()
  return <Navigate to={`${path}${search}`} replace />
}

// Layers and Build stay beside the institute's rooms until the rooms take over their jobs (the new
// app's last step); until then the app opens on Layers.
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MUDApp />}>
          <Route index element={<MovedTo path="/layers" />} />
          <Route path="layers" element={<LayersWorkspace />} />
          <Route path="build" element={<BuildWorkspace />} />
          <Route path="rooms/:roomId" element={<RoomPage />} />
          <Route path="rooms" element={<MovedTo path={HALL_PATH} />} />
          <Route path="institute" element={<MovedTo path={HALL_PATH} />} />
          <Route path="*" element={<MovedTo path="/layers" />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
