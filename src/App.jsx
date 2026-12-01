
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from 'react-router'

import Navbar from './components/Navbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <header>
        <h1>Seismic</h1>
        <p>Global Earthquake Activity Monitor</p>
        <Navbar />
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route
            path="/explore"
            element={
              <section>
                <h2>Explore Earthquakes</h2>
                <p>Search and filtering coming soon.</p>
              </section>
            }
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
                  Visit USGS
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
      </main>
    </BrowserRouter>
  )
}

export default App
