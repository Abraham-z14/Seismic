
import { useState } from 'react'
import { Link } from 'react-router'
import { useEarthquakes } from '../hooks/useEarthquakes.js'
import {
  estimateEnergy,
  compareMagnitudes,
  formatEnergy,
} from '../utils/seismicCalculations.js'
import './Compare.css'

const RESULT_LIMIT = 100

function formatNumber(value, digits = 2) {
  return Number.isFinite(value)
    ? value.toLocaleString(undefined, {
        maximumFractionDigits: digits,
      })
    : 'Unavailable'
}

function EventPicker({ label, earthquakes, value, onChange }) {
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()

  const matches = earthquakes.filter(event =>
    (event.properties?.place ?? '')
      .toLowerCase()
      .includes(query) ||
    event.id.toLowerCase().includes(query)
  )

  const options = matches.slice(0, RESULT_LIMIT)

  const selected = earthquakes.find(
    event => event.id === value
  )

  if (
    selected &&
    !options.some(event => event.id === value)
  ) {
    options.unshift(selected)
  }

  return (
    <div className="comparison-picker">
      <h3>{label}</h3>

      <label>
        Search by location or event ID
        <input
          type="search"
          value={search}
          placeholder="Search earthquakes..."
          onChange={event => setSearch(event.target.value)}
        />
      </label>

      <label>
        Select an earthquake

        <select
          value={value}
          onChange={event => onChange(event.target.value)}
        >
          <option value="">Choose an event</option>

          {options.map(event => (
            <option key={event.id} value={event.id}>
              M {event.properties.mag ?? 'N/A'} —{' '}
              {event.properties.place ?? 'Unknown location'}
              {' — '}{event.id}
            </option>
          ))}
        </select>
      </label>

      <small>
        {matches.length} matching events.
        Up to {RESULT_LIMIT} results shown,
        plus your selected event.
      </small>
    </div>
  )
}

function EventSummary({ earthquake, label }) {
  const { properties, geometry } = earthquake
  const magnitude = properties.mag
  const depth = geometry?.coordinates?.[2]

  return (
    <article className="comparison-event">
      <span className="eyebrow">{label}</span>

      <h3>{properties.place ?? 'Unknown location'}</h3>

      <strong className="comparison-magnitude">
        {formatNumber(magnitude, 2)}
      </strong>

      <p>
        Magnitude type: {properties.magType ?? 'Unknown'}
      </p>

      <dl className="comparison-measurements">
        <div>
          <dt>Depth</dt>
          <dd>
            {Number.isFinite(depth)
              ? `${depth.toFixed(1)} km`
              : 'Unavailable'}
          </dd>
        </div>

        <div>
          <dt>Estimated energy</dt>
          <dd>
            {formatEnergy(estimateEnergy(magnitude))}
          </dd>
        </div>

        <div>
          <dt>Intensity (MMI)</dt>
          <dd>{properties.mmi ?? 'Unavailable'}</dd>
        </div>

        <div>
          <dt>Felt reports</dt>
          <dd>{properties.felt ?? 'Unavailable'}</dd>
        </div>

        <div>
          <dt>Occurrence time</dt>
          <dd>
            {properties.time == null
              ? 'Unavailable'
              : new Date(properties.time).toLocaleString()}
          </dd>
        </div>
      </dl>

      <Link
        to={`/earthquake/${encodeURIComponent(earthquake.id)}`}
      >
        View full event details →
      </Link>
    </article>
  )
}

function Compare() {
  const [period, setPeriod] = useState('day')
  const [firstId, setFirstId] = useState('')
  const [secondId, setSecondId] = useState('')

  const { earthquakes, loading, error } =
    useEarthquakes(period)

  const first = earthquakes.find(
    event => event.id === firstId
  )

  const second = earthquakes.find(
    event => event.id === secondId
  )

  const comparison = first && second
    ? compareMagnitudes(
        first.properties.mag,
        second.properties.mag
      )
    : null

  const firstDepth = first?.geometry?.coordinates?.[2]
  const secondDepth = second?.geometry?.coordinates?.[2]

  const depthDifference =
    Number.isFinite(firstDepth) &&
    Number.isFinite(secondDepth)
      ? Math.abs(firstDepth - secondDepth)
      : null

  const sameEvent = firstId && firstId === secondId

  function changePeriod(event) {
    setPeriod(event.target.value)
    setFirstId('')
    setSecondId('')
  }

  return (
    <section className="compare-page">
      <p className="eyebrow">Comparative analysis</p>

      <h2>Compare Earthquakes</h2>

      <p>
        Select two recorded events to compare their
        seismic characteristics.
      </p>

      <div className="filter-controls">
        <label>
          Time period

          <select value={period} onChange={changePeriod}>
            <option value="hour">Past hour</option>
            <option value="day">Past 24 hours</option>
            <option value="week">Past week</option>
            <option value="month">Past month</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() => {
            setFirstId('')
            setSecondId('')
          }}
        >
          Clear selection
        </button>
      </div>

      {loading && (
        <p role="status">Loading earthquake events...</p>
      )}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          {earthquakes.length === 0 ? (
            <p>No events available for this time period.</p>
          ) : (
            <div className="comparison-grid">
              <EventPicker
                key={`first-${period}`}
                label="Event A"
                earthquakes={earthquakes}
                value={firstId}
                onChange={setFirstId}
              />

              <EventPicker
                key={`second-${period}`}
                label="Event B"
                earthquakes={earthquakes}
                value={secondId}
                onChange={setSecondId}
              />
            </div>
          )}

          {sameEvent && (
            <p role="status">
              Select two different earthquakes to compare.
            </p>
          )}

          <div className="comparison-grid">
            {first && (
              <EventSummary
                earthquake={first}
                label="Event A"
              />
            )}

            {second && (
              <EventSummary
                earthquake={second}
                label="Event B"
              />
            )}
          </div>

          {first && second && !sameEvent && (
            <div className="comparison-analysis">
              <h3>Comparison results</h3>

              <div className="comparison-results">
                <div>
                  <span>Magnitude difference</span>
                  <strong>
                    {formatNumber(comparison?.difference)}
                  </strong>
                </div>

                <div>
                  <span>Estimated energy ratio</span>
                  <strong>
                    {comparison
                      ? `${formatNumber(comparison.energyRatio)}×`
                      : 'Unavailable'}
                  </strong>
                </div>

                <div>
                  <span>Amplitude ratio</span>
                  <strong>
                    {comparison
                      ? `${formatNumber(comparison.amplitudeRatio)}×`
                      : 'Unavailable'}
                  </strong>
                </div>

                <div>
                  <span>Depth difference</span>
                  <strong>
                    {depthDifference == null
                      ? 'Unavailable'
                      : `${depthDifference.toFixed(1)} km`}
                  </strong>
                </div>
              </div>

              {comparison && (
                <p className="comparison-conclusion">
                  {comparison.stronger === 'equal'
                    ? 'Both events have equal reported magnitudes.'
                    : `Event ${
                        comparison.stronger === 'first'
                          ? 'A'
                          : 'B'
                      } has the higher reported magnitude.`}
                </p>
              )}

              {first.properties.magType !==
                second.properties.magType && (
                <p>
                  These events use different magnitude
                  types. Numerical comparisons are approximate.
                </p>
              )}

              <p className="comparison-note">
                Energy and amplitude ratios are approximate
                magnitude-based estimates. They do not
                describe actual force, local shaking,
                damage, or future earthquake risk.
              </p>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default Compare
