
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useEarthquakes } from '../hooks/useEarthquakes.js'
import EarthquakeCard from '../components/EarthquakeCard.jsx'
import './Dashboard.css'

const PAGE_SIZE = 20

function DashboardMetric({ label, value, description }) {
  return (
    <div className="dashboard-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </div>
  )
}

function Dashboard() {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const {
    earthquakes,
    metadata,
    loading,
    error,
  } = useEarthquakes('day')

  const statistics = useMemo(() => {
    const magnitudes = earthquakes
      .map(event => event.properties?.mag)
      .filter(Number.isFinite)

    const depths = earthquakes
      .map(event => event.geometry?.coordinates?.[2])
      .filter(Number.isFinite)

    return {
      total: earthquakes.length,

      highestMagnitude: magnitudes.length
        ? Math.max(...magnitudes)
        : null,

      significantEvents: magnitudes.filter(
        magnitude => magnitude >= 4
      ).length,

      averageDepth: depths.length
        ? depths.reduce((sum, depth) => sum + depth, 0) /
          depths.length
        : null,
    }
  }, [earthquakes])

  const recentEvents = useMemo(
    () => [...earthquakes].sort(
      (a, b) =>
        (b.properties?.time ?? 0) -
        (a.properties?.time ?? 0)
    ),
    [earthquakes]
  )

  return (
    <section className="dashboard-page">
      <p className="eyebrow">Global monitoring</p>

      <h2>Global Seismic Overview</h2>

      <p>
        Explore recorded seismic activity around
        the world during the past 24 hours.
      </p>

      {loading && (
        <p role="status">
          Loading earthquake data...
        </p>
      )}

      {error && (
        <p role="alert">{error}</p>
      )}

      {!loading && !error && (
        <>
          {metadata?.generated && (
            <p className="dashboard-timestamp">
              Feed generated:{' '}
              {new Date(metadata.generated).toLocaleString()}
            </p>
          )}

          <div className="dashboard-metrics">
            <DashboardMetric
              label="Recorded events"
              value={statistics.total.toLocaleString()}
              description="Past 24 hours"
            />

            <DashboardMetric
              label="Highest magnitude"
              value={
                statistics.highestMagnitude?.toFixed(1)
                ?? 'N/A'
              }
              description="Maximum reported magnitude"
            />

            <DashboardMetric
              label="M4+ events"
              value={statistics.significantEvents}
              description="Magnitude 4 and above"
            />

            <DashboardMetric
              label="Average depth"
              value={
                statistics.averageDepth == null
                  ? 'Unavailable'
                  : `${statistics.averageDepth.toFixed(1)} km`
              }
              description="Records with available depth"
            />
          </div>
        </>
      )}

      <div className="dashboard-navigation">
        <h3>Explore Seismic</h3>

        <div className="dashboard-navigation-grid">
          <Link to="/explore">
            <strong>Explore Events →</strong>
            <span>
              Search, filter and sort earthquake records.
            </span>
          </Link>

          <Link to="/locations">
            <strong>Location Directory →</strong>
            <span>
              Browse geographical activity from A–Z.
            </span>
          </Link>

          <Link to="/compare">
            <strong>Compare Earthquakes →</strong>
            <span>
              Compare magnitude, energy and depth.
            </span>
          </Link>

          <Link to="/map">
            <strong>World Map →</strong>
            <span>
              Visualize global earthquake distribution.
            </span>
          </Link>

          <Link to="/outlook">
            <strong>Activity Outlook →</strong>
            <span>
              Examine historical trends and official
              aftershock forecasts.
            </span>
          </Link>

          <Link to="/about">
            <strong>About Seismic →</strong>
            <span>
              Learn about our data and methodology.
            </span>
          </Link>
        </div>
      </div>

      {!loading && !error && (
        <div className="dashboard-recent">
          <h3>Recent earthquake activity</h3>

          <p>
            Recorded events ordered from newest to oldest.
          </p>

          {earthquakes.length === 0 ? (
            <p>No earthquake events found.</p>
          ) : (
            <>
              <div className="earthquake-list">
                {recentEvents
                  .slice(0, visibleCount)
                  .map(earthquake => (
                    <EarthquakeCard
                      key={earthquake.id}
                      earthquake={earthquake}
                    />
                  ))}
              </div>

              <div className="dashboard-pagination">
                <p aria-live="polite">
                  Showing{' '}
                  {Math.min(visibleCount, earthquakes.length)}
                  {' of '}
                  {earthquakes.length} events.
                </p>

                {visibleCount < earthquakes.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount(previous =>
                        previous + PAGE_SIZE
                      )
                    }
                  >
                    Load more events
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <p className="dashboard-disclaimer">
        Data provided by the United States Geological
        Survey. Recorded event counts may include other
        seismic event types. Data may be revised as
        additional information becomes available.
        Seismic is not an emergency warning system.
      </p>
    </section>
  )
}

export default Dashboard
