
import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router'

import Navbar from './components/Navbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Explore from './pages/Explore.jsx'
import Locations from './pages/Locations.jsx'
import Compare from './pages/Compare.jsx'
import Outlook from './pages/Outlook.jsx'
import EarthquakeDetails from './pages/EarthquakeDetails.jsx'
import './App.css'

const WorldMap = lazy(() => import('./pages/WorldMap.jsx'))

function AppLayout() {
  const location = useLocation()

  return (
    <>
      <header className="site-header">
        <h1>Seismic</h1>
        <p>Global Earthquake Activity Monitor</p>
        <Navbar />
      </header>

      <main
        className="route-view"
        key={location.pathname}
      >
        <Suspense
          fallback={
            <p role="status">Loading page...</p>
          }
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />

            <Route path="/explore" element={<Explore />} />

            <Route path="/locations" element={<Locations />} />

            <Route path="/compare" element={<Compare />} />

            <Route path="/map" element={<WorldMap />} />

            <Route path="/outlook" element={<Outlook />} />

            <Route
              path="/earthquake/:id"
              element={<EarthquakeDetails />}
            />

            <Route
              path="/about"
              element={
                <section>
                  <h2>About Seismic</h2>
                  <p>
                    Seismic is an earthquake monitoring application
                    powered by public USGS earthquake data.
                  </p>
                  <a
                    href="https://earthquake.usgs.gov/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit USGS ↗
                  </a>
                </section>
              }
            />

            <Route
              path="*"
              element={
                <section>
                  <h2>Page Not Found</h2>
                  <p>The requested page does not exist.</p>
                  <Link to="/">Return to Dashboard</Link>
                </section>
              }
            />
          </Routes>
        </Suspense>
      </main>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App
