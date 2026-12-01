
import { useState, useMemo } from 'react'
import { useEarthquakes } from '../hooks/useEarthquakes.js'
import EarthquakeCard from '../components/EarthquakeCard.jsx'
import FilterControls from '../components/FilterControls.jsx'
import {
  DEFAULT_FILTERS,
  filterEarthquakes,
} from '../utils/earthquakeFilters.js'

const PAGE_SIZE = 30

function Explore() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const {
    earthquakes,
    metadata,
    loading,
    error,
  } = useEarthquakes(filters.period)

  const filteredEarthquakes = useMemo(
    () => filterEarthquakes(earthquakes, filters),
    [earthquakes, filters]
  )

  function handleFilterChange(name, value) {
    setFilters(previous => ({
      ...previous,
      [name]: value,
    }))

    setVisibleCount(PAGE_SIZE)
  }

  function handleReset() {
    setFilters(DEFAULT_FILTERS)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="explore-page">
      <h2>Explore Earthquakes</h2>

      <p>Search and filter recent seismic activity worldwide.</p>

      <FilterControls
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {loading && (
        <p role="status">Loading earthquake data...</p>
      )}

      {error && (
        <p role="alert">{error}</p>
      )}

      {!loading && !error && (
        <>
          <p aria-live="polite">
            {filteredEarthquakes.length} matching events
            {' out of '}
            {earthquakes.length} total events.
          </p>

          {metadata?.generated && (
            <p>
              Feed generated:{' '}
              {new Date(metadata.generated).toLocaleString()}
            </p>
          )}

          {filteredEarthquakes.length === 0 ? (
            <p>No earthquakes match your filters.</p>
          ) : (
            <>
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

              <p>
                Showing{' '}
                {Math.min(
                  visibleCount,
                  filteredEarthquakes.length
                )}
                {' of '}
                {filteredEarthquakes.length} matching events.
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
                  Load more
                </button>
              )}
            </>
          )}
        </>
      )}
    </section>
  )
}

export default Explore
