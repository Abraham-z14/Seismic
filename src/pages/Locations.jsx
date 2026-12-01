
import { useMemo, useState } from 'react'
import { useEarthquakes } from '../hooks/useEarthquakes.js'
import { groupEarthquakesByLocation } from '../utils/locationGroups.js'
import EarthquakeCard from '../components/EarthquakeCard.jsx'
import './Locations.css'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const PAGE_SIZE = 20

function Locations() {
  const [period, setPeriod] = useState('day')
  const [letter, setLetter] = useState('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('alphabetical')
  const [selected, setSelected] = useState(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const {
    earthquakes,
    loading,
    error,
    metadata,
  } = useEarthquakes(period)

  const groups = useMemo(
    () => groupEarthquakesByLocation(earthquakes),
    [earthquakes]
  )

  const filteredGroups = groups
    .filter(group => {
      const matchesLetter =
        letter === 'All' ||
        group.name.toUpperCase().startsWith(letter)

      const matchesSearch = group.name
        .toLowerCase()
        .includes(search.trim().toLowerCase())

      return matchesLetter && matchesSearch
    })
    .sort((a, b) => {
      if (sort === 'count') {
        return b.count - a.count
      }

      if (sort === 'magnitude') {
        return (
          (b.maxMagnitude ?? -Infinity) -
          (a.maxMagnitude ?? -Infinity)
        )
      }

      return a.name.localeCompare(b.name)
    })

  function toggleLocation(name) {
    setSelected(previous =>
      previous === name ? null : name
    )
    setVisibleCount(PAGE_SIZE)
  }

  function resetFilters() {
    setLetter('All')
    setSearch('')
    setSort('alphabetical')
    setPeriod('day')
    setSelected(null)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="locations-page">
      <p className="eyebrow">Regional analysis</p>
      <h2>Location Directory</h2>

      <p>
        Explore recorded seismic activity by geographical area.
      </p>

      <div className="filter-controls">
        <label>
          Search locations
          <input
            type="search"
            placeholder="Find a location..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </label>

        <label>
          Time period
          <select
            value={period}
            onChange={event => {
              setPeriod(event.target.value)
              setSelected(null)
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
          Sort locations
          <select
            value={sort}
            onChange={event => setSort(event.target.value)}
          >
            <option value="alphabetical">Alphabetical — A–Z</option>
            <option value="count">Most recorded events</option>
            <option value="magnitude">Highest magnitude</option>
          </select>
        </label>

        <button type="button" onClick={resetFilters}>
          Reset filters
        </button>
      </div>

      <div
        className="alphabet-filter"
        aria-label="Filter locations alphabetically"
      >
        {['All', ...ALPHABET].map(character => (
          <button
            key={character}
            type="button"
            className={letter === character ? 'selected' : ''}
            aria-pressed={letter === character}
            onClick={() => setLetter(character)}
          >
            {character}
          </button>
        ))}
      </div>

      {loading && (
        <p role="status">Loading regional activity...</p>
      )}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="location-summary">
            <span aria-live="polite">
              {filteredGroups.length} of {groups.length} locations
            </span>

            <span>
              {earthquakes.length} total recorded events
            </span>
          </div>

          {metadata?.generated && (
            <p>
              Feed generated:{' '}
              {new Date(metadata.generated).toLocaleString()}
            </p>
          )}

          {filteredGroups.length === 0 && (
            <p>No matching locations found.</p>
          )}

          <div className="location-list">
            {filteredGroups.map(group => (
              <article
                className="location-card"
                key={group.name}
              >
                <button
                  type="button"
                  className="location-toggle"
                  aria-expanded={selected === group.name}
                  onClick={() => toggleLocation(group.name)}
                >
                  <div className="location-name">
                    <strong>{group.name}</strong>
                    <span>{group.count} recorded events</span>
                  </div>

                  <div className="location-peak">
                    <strong>
                      {group.maxMagnitude?.toFixed(1) ?? 'N/A'}
                    </strong>
                    <span>Peak magnitude</span>
                  </div>

                  <span className="location-arrow" aria-hidden="true">
                    {selected === group.name ? '−' : '+'}
                  </span>
                </button>

                <div className="location-stats">
                  <span>
                    Average magnitude:{' '}
                    {group.averageMagnitude?.toFixed(2) ?? 'N/A'}
                  </span>

                  <span>
                    Average depth:{' '}
                    {group.averageDepth == null
                      ? 'Unavailable'
                      : `${group.averageDepth.toFixed(1)} km`}
                  </span>
                </div>

                {selected === group.name && (
                  <div className="location-events">
                    <h3>Recorded events</h3>

                    {group.earthquakes
                      .slice(0, visibleCount)
                      .map(earthquake => (
                        <EarthquakeCard
                          key={earthquake.id}
                          earthquake={earthquake}
                        />
                      ))}

                    <p>
                      Showing{' '}
                      {Math.min(visibleCount, group.count)}
                      {' of '}
                      {group.count} events.
                    </p>

                    {visibleCount < group.count && (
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
                )}
              </article>
            ))}
          </div>

          <p className="location-disclaimer">
            Locations are grouped using USGS geographical
            descriptions rather than verified administrative
            boundaries. Statistics describe recorded events
            within the selected time period.
          </p>
        </>
      )}
    </section>
  )
}

export default Locations
