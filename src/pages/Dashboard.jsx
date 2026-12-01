
import { useEarthquakes } from '../hooks/useEarthquakes.js'
import EarthquakeCard from '../components/EarthquakeCard.jsx'

function Dashboard() {
  const {
    earthquakes,
    metadata,
    loading,
    error,
  } = useEarthquakes('day')

  return (
    <section>
      <h2>Earthquakes in the past 24 hours</h2>

      {loading && <p role="status">Loading earthquake data...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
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
        </>
      )}
    </section>
  )
}

export default Dashboard
