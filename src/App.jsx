
import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router'

import Navbar from './components/Navbar.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Explore from './pages/Explore.jsx'
import Locations from './pages/Locations.jsx'
import Compare from './pages/Compare.jsx'
import Outlook from './pages/Outlook.jsx'
import EarthquakeDetails from './pages/EarthquakeDetails.jsx'
import './App.css'

const WorldMap = lazy(() => import('./pages/WorldMap.jsx'))

function About() {
  return (
    <section className="about-page">
      <p className="eyebrow">Application information</p>

      <h2>About Seismic</h2>

      <div className="detail-panel">
        <h3>Our purpose</h3>

        <p>
          Seismic is an interactive global earthquake
          monitoring and analysis application designed
          to make public seismic data more accessible
          and understandable.
        </p>
      </div>

      <div className="detail-panel">
        <h3>Data sources</h3>

        <p>
          Earthquake records and official aftershock
          forecasts are provided by the United States
          Geological Survey (USGS).
        </p>

        <p>
          Interactive geographical visualization is
          powered by Leaflet and OpenStreetMap.
        </p>

        <p>
          <a
            href="https://earthquake.usgs.gov/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit USGS ↗
          </a>
        </p>

        <p>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
          >
            OpenStreetMap attribution ↗
          </a>
        </p>
      </div>

      <div className="detail-panel">
        <h3>Scientific methodology</h3>

        <p>
          Seismic compares reported magnitudes, depths,
          and approximate seismic energy using
          magnitude-based mathematical relationships.
        </p>

        <p>
          Historical activity analysis compares two
          consecutive seven-day periods using complete
          UTC calendar days.
        </p>

        <p>
          Aftershock probabilities are retrieved from
          official USGS forecast products when available.
          Seismic does not generate these probabilities.
        </p>
      </div>

      <div className="detail-panel">
        <h3>Limitations</h3>

        <p>
          Recorded events do not represent every
          earthquake occurring worldwide. Detection,
          reporting coverage, and catalog revisions
          can affect the available information.
        </p>

        <p>
          Energy estimates do not directly measure
          force, damage, or local ground shaking.
          Location groups are based on reported
          geographical descriptions rather than
          precise administrative boundaries.
        </p>

        <p>
          Seismic is an educational and informational
          application, not an earthquake prediction
          or emergency warning system.
        </p>
      </div>

      <div className="detail-panel">
        <h3>Technology</h3>

        <p>
          Built with React, JavaScript, Vite,
          React Router, Leaflet, CSS, and SVG.
        </p>

        <p>
          Developed as a frontend external API
          integration project.
        </p>
      </div>
    </section>
  )
}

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
        <ErrorBoundary>
          <Suspense
            fallback={
              <p role="status">Loading page...</p>
            }
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />

              <Route
                path="/explore"
                element={<Explore />}
              />

              <Route
                path="/locations"
                element={<Locations />}
              />

              <Route
                path="/compare"
                element={<Compare />}
              />

              <Route
                path="/map"
                element={<WorldMap />}
              />

              <Route
                path="/outlook"
                element={<Outlook />}
              />

              <Route
                path="/earthquake/:id"
                element={<EarthquakeDetails />}
              />

              <Route
                path="/about"
                element={<About />}
              />

              <Route
                path="*"
                element={
                  <section>
                    <h2>Page Not Found</h2>

                    <p>
                      The requested page does not exist.
                    </p>

                    <Link to="/">
                      Return to Dashboard
                    </Link>
                  </section>
                }
              />
            </Routes>
          </Suspense>
        </ErrorBoundary>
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
