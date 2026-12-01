
import { useEarthquakes } from './hooks/useEarthquakes.js'
import EarthquakeCard from './components/EarthquakeCard.jsx'
import './App.css'

function App() {
  const {
    earthquakes,
    metadata,
    loading,
    error,
  } = useEarthquakes('day')

  return (
    <main>
      <header>
        <h1>Seismic</h1>
        <p>Global Earthquake Activity Monitor</p>
      </header>

      {loading && <p role="status">Loading earthquake data...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <section>
          <h2>Earthquakes in the past 24 hours</h2>

          <p>Total events: {earthquakes.length}</p>

          {metadata?.generated && (
            <p>
              Feed generated:{' '}
              {new Date(metadata.generated).toLocaleString()}
            </p>
          )}

          {earthquakes.length === 0 ? (
            <p>No earthquake events found.</p>
          ) : (
            <div className="earthquake-list">
              {earthquakes.map(earthquake => (
                <EarthquakeCard
                  key={earthquake.id}
                  earthquake={earthquake}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  )
}

export default App
