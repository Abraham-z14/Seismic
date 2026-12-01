
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useEarthquakes } from '../hooks/useEarthquakes.js'
import SeismicMap from '../components/SeismicMap.jsx'
import EarthquakeCard from '../components/EarthquakeCard.jsx'
import './WorldMap.css'

const PAGE_SIZE = 20

function hasValidCoordinates(earthquake) {
  const [longitude, latitude] =
    earthquake.geometry?.coordinates ?? []

  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  )
}

function WorldMap() {
  const navigate = useNavigate()

  const [period, setPeriod] = useState('day')
  const [magnitude, setMagnitude] = useState('all')
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const {
    earthquakes,
    loading,
    error,
    metadata,
  } = useEarthquakes(period)

  const filteredEarthquakes = useMemo(() => {
    const query = search.trim().toLowerCase()

    return earthquakes.filter(earthquake => {
      const properties = earthquake.properties ?? {}

      const matchesLocation =
        (properties.place ?? '')
          .toLowerCase()
          .includes(query)

      const matchesMagnitude =
        magnitude === 'all' ||
        (
          Number.isFinite(properties.mag) &&
          properties.mag >= Number(magnitude)
        )

      return matchesLocation && matchesMagnitude
    })
  }, [earthquakes, magnitude, search])

  const mappedEarthquakes = useMemo(
    () => filteredEarthquakes.filter(hasValidCoordinates),
    [filteredEarthquakes]
  )

  const handleSelect = useCallback(id => {
    navigate(`/earthquake/${encodeURIComponent(id)}`)
  }, [navigate])

  function resetFilters() {
    setPeriod('day')
    setMagnitude('all')
    setSearch('')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="world-map-page">
      <p className="eyebrow">Geographical analysis</p>

      <h2>Global Earthquake Map</h2>

      <p>
        Explore the geographical distribution of
        recorded seismic activity around the world.
      </p>

      <div className="filter-controls">
        <label>
          Search locations

          <input
            type="search"
            placeholder="Search Alaska, Japan, Chile..."
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          />
        </label>

        <label>
          Time period

          <select
            value={period}
            onChange={event => {
              setPeriod(event.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          >
            <option value="hour">Past hour</option>
            <option value="day">Past 24 hours</option>
            <option value="week">Past week</option>
            <option value="month">Past month</option>
          </select>
        </label>

        <label>
          Minimum magnitude

          <select
            value={magnitude}
            onChange={event => {
              setMagnitude(event.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          >
            <option value="all">All magnitudes</option>
            <option value="2">Magnitude 2+</option>
            <option value="4">Magnitude 4+</option>
            <option value="6">Magnitude 6+</option>
            <option value="7">Magnitude 7+</option>
          </select>
        </label>

        <button type="button" onClick={resetFilters}>
          Reset filters
        </button>
      </div>

      {loading && (
        <p role="status">Loading global seismic activity...</p>
      )}

      {error && (
        <p role="alert">{error}</p>
      )}

      {!loading && !error && (
        <>
          <div className="map-statistics">
            <div>
              <span>Recorded events</span>
              <strong>{earthquakes.length}</strong>
            </div>

            <div>
              <span>Matching events</span>
              <strong>{filteredEarthquakes.length}</strong>
            </div>

            <div>
              <span>Mapped events</span>
              <strong>{mappedEarthquakes.length}</strong>
            </div>
          </div>

          <SeismicMap
            earthquakes={mappedEarthquakes}
            onSelect={handleSelect}
          />

          <p className="map-instructions">
            Zoom and drag to explore the map.
            Hover over a marker to preview its information,
            or select it to open the full event analysis.
          </p>

          {metadata?.generated && (
            <p className="map-instructions">
              Feed generated:{' '}
              {new Date(metadata.generated).toLocaleString()}
            </p>
          )}

          {filteredEarthquakes.length === 0 && (
            <p role="status">
              No earthquake events match your filters.
            </p>
          )}

          <div className="map-event-list">
            <h3>Matching earthquake records</h3>

            <p>
              Browse the same filtered records without
              interacting with the map.
            </p>

            <div className="earthquake-list">
              {filteredEarthquakes
                .slice(0, visibleCount)
                .map(earthquake => (
                  <EarthquakeCard
                    key={earthquake.id}
                    earthquake={earthquake}
                  />
                ))}
            </div>

            <p aria-live="polite">
              Showing{' '}
              {Math.min(
                visibleCount,
                filteredEarthquakes.length
              )}
              {' of '}
              {filteredEarthquakes.length} events.
            </p>

            {visibleCount < filteredEarthquakes.length && (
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

          <p className="map-instructions">
            Marker sizes and colors represent reported
            magnitude, not the physical area affected
            by an earthquake.
          </p>
        </>
      )}
    </section>
  )
}

export default WorldMap
