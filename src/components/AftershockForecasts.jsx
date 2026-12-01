
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import {
  findForecastEvents,
  fetchAftershockForecast,
} from '../services/aftershockApi.js'

import './AftershockForecasts.css'

function formatTimestamp(value) {
  if (!Number.isFinite(value) || value <= 0) {
    return 'Unavailable'
  }

  const date = new Date(value)

  return Number.isFinite(date.getTime())
    ? date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
    : 'Unavailable'
}

function validProbability(value) {
  return Number.isFinite(value) &&
    value >= 0 &&
    value <= 1
}

function formatProbability(value) {
  if (!validProbability(value)) {
    return 'Unavailable'
  }

  const percentage = value * 100

  if (percentage > 0 && percentage < 0.0001) {
    return '<0.0001%'
  }

  if (percentage < 100 && percentage > 99.9999) {
    return '>99.9999%'
  }

  return `${percentage.toLocaleString(undefined, {
    maximumFractionDigits: 4,
  })}%`
}

function ProbabilityRow({ bin }) {
  const probability = bin.probability

  const validRange =
    Number.isFinite(bin.p95minimum) &&
    Number.isFinite(bin.p95maximum) &&
    bin.p95minimum >= 0 &&
    bin.p95maximum >= bin.p95minimum

  return (
    <div className="forecast-probability">
      <div className="forecast-probability-label">
        <strong>M{bin.magnitude}+</strong>

        <strong>
          {formatProbability(probability)}
        </strong>
      </div>

      <div
        className="forecast-track"
        aria-hidden="true"
      >
        <div
          className="forecast-fill"
          style={{
            width: validProbability(probability)
              ? `${probability * 100}%`
              : '0%',
          }}
        />
      </div>

      <small>
        95% forecast count range:{' '}
        {validRange
          ? `${bin.p95minimum}–${bin.p95maximum}`
          : 'Unavailable'}
      </small>
    </div>
  )
}

function ForecastResults({ result, retrievedAt }) {
  const { forecast, earthquake } = result

  const periods = forecast.forecast.filter(
    period => period && Array.isArray(period.bins)
  )

  const preferredIndex = periods.findIndex(
    period => period.label === forecast.advisoryTimeFrame
  )

  const [periodIndex, setPeriodIndex] = useState(
    preferredIndex >= 0 ? preferredIndex : 0
  )

  const period = periods[periodIndex]

  const expired =
    Number.isFinite(forecast.expireTime) &&
    forecast.expireTime > 0 &&
    forecast.expireTime <= retrievedAt

  const updateDue =
    Number.isFinite(forecast.nextForecastTime) &&
    forecast.nextForecastTime > 0 &&
    forecast.nextForecastTime <= retrievedAt

  const windowEnded =
    Number.isFinite(period?.timeEnd) &&
    period.timeEnd <= retrievedAt

  const bins = (period?.bins ?? [])
    .filter(bin => Number.isFinite(bin?.magnitude))
    .sort((a, b) => a.magnitude - b.magnitude)

  return (
    <div className="forecast-results">
      <div className="forecast-mainshock">
        <span className="eyebrow">
          Selected mainshock
        </span>

        <strong>
          M{earthquake.properties.mag ?? 'N/A'}
        </strong>

        <h3>
          {earthquake.properties.place ?? 'Unknown location'}
        </h3>

        <Link
          to={`/earthquake/${encodeURIComponent(earthquake.id)}`}
        >
          View earthquake details →
        </Link>
      </div>

      {expired && (
        <p role="alert" className="forecast-warning">
          This forecast has expired. These values
          are displayed for historical reference only.
        </p>
      )}

      {!expired && updateDue && (
        <p role="status" className="forecast-warning">
          The scheduled update time has passed.
          Reload the forecast or consult USGS for
          newer information.
        </p>
      )}

      <div className="forecast-metadata">
        <div>
          <span>Forecast created</span>
          <strong>
            {formatTimestamp(forecast.creationTime)}
          </strong>
        </div>

        <div>
          <span>Expiration</span>
          <strong>
            {formatTimestamp(forecast.expireTime)}
          </strong>
        </div>

        <div>
          <span>Next scheduled update</span>
          <strong>
            {formatTimestamp(forecast.nextForecastTime)}
          </strong>
        </div>

        <div>
          <span>Retrieved by Seismic</span>
          <strong>
            {formatTimestamp(retrievedAt)}
          </strong>
        </div>
      </div>

      <p className="forecast-note">
        Scientific model:{' '}
        {forecast.model?.name ?? 'Unavailable'}
      </p>

      {periods.length > 0 ? (
        <>
          <h3>Forecast duration</h3>

          <div
            className="forecast-periods"
            aria-label="Forecast duration"
          >
            {periods.map((item, index) => (
              <button
                type="button"
                key={index}
                aria-pressed={periodIndex === index}
                onClick={() => setPeriodIndex(index)}
              >
                {item.label ?? `Period ${index + 1}`}
              </button>
            ))}
          </div>

          <div className="forecast-window">
            <span>
              From: {formatTimestamp(period.timeStart)}
            </span>

            <span>
              To: {formatTimestamp(period.timeEnd)}
            </span>
          </div>

          {windowEnded && (
            <p role="status" className="forecast-warning">
              This forecast interval has already ended.
              Its probabilities are historical values,
              not estimates for the remaining future.
            </p>
          )}

          <h3>
            Probability of at least one aftershock
          </h3>

          {bins.length > 0 ? (
            <div className="forecast-probabilities">
              {bins.map((bin, index) => (
                <ProbabilityRow
                  key={`${bin.magnitude}-${index}`}
                  bin={bin}
                />
              ))}
            </div>
          ) : (
            <p>No magnitude thresholds available.</p>
          )}

          {Number.isFinite(
            period.aboveMainshockMag?.magnitude
          ) && (
            <div className="forecast-larger-event">
              <span>
                Probability at or above the reported
                mainshock threshold
                {' (M'}
                {period.aboveMainshockMag.magnitude}
                {'+)'}
              </span>

              <strong>
                {formatProbability(
                  period.aboveMainshockMag.probability
                )}
              </strong>
            </div>
          )}
        </>
      ) : (
        <p>No forecast periods are available.</p>
      )}

      <p className="forecast-note">
        These probabilities apply to the published
        earthquake sequence and specified time window.
        Magnitude thresholds overlap, so probabilities
        must not be added together.
      </p>

      <p className="forecast-note">
        Forecasts are statistical estimates, not
        guarantees, exact predictions, or emergency
        warnings. Expiration and update checks reflect
        the retrieval time.
      </p>

      <div className="forecast-links">
        <a
          href={result.forecastUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Official USGS forecast JSON ↗
        </a>

        <a
          href="https://earthquake.usgs.gov/data/oaf/"
          target="_blank"
          rel="noopener noreferrer"
        >
          USGS aftershock information ↗
        </a>
      </div>
    </div>
  )
}

function ForecastLoader({ eventId }) {
  const [state, setState] = useState({
    status: 'loading',
  })

  useEffect(() => {
    const controller = new AbortController()

    async function loadForecast() {
      try {
        const result = await fetchAftershockForecast(
          eventId,
          controller.signal
        )

        if (!controller.signal.aborted) {
          setState({
            status: result ? 'success' : 'unavailable',
            result,
            retrievedAt: Date.now(),
          })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setState({
            status: 'error',
            message: error.message,
          })
        }
      }
    }

    loadForecast()

    return () => controller.abort()
  }, [eventId])

  if (state.status === 'loading') {
    return (
      <p role="status">
        Retrieving official USGS forecast...
      </p>
    )
  }

  if (state.status === 'error') {
    return (
      <p role="alert">{state.message}</p>
    )
  }

  if (state.status === 'unavailable') {
    return (
      <p>No official forecast is currently available.</p>
    )
  }

  return (
    <ForecastResults
      result={state.result}
      retrievedAt={state.retrievedAt}
    />
  )
}

function AftershockForecasts({ earthquakes }) {
  const [selectedId, setSelectedId] = useState('')
  const [revision, setRevision] = useState(0)

  const candidates = findForecastEvents(earthquakes)

  return (
    <section className="outlook-panel aftershock-panel">
      <p className="eyebrow">Official scientific forecasts</p>

      <h3>Aftershock Outlook</h3>

      <p>
        Explore event-specific aftershock probabilities
        published by the USGS.
      </p>

      <p>
        {candidates.length} events in this feed
        advertise forecast products.
      </p>

      {candidates.length === 0 ? (
        <p>
          No official aftershock forecast products
          were found in the current feed.
        </p>
      ) : (
        <div className="forecast-controls">
          <label>
            Select an earthquake sequence

            <select
              value={selectedId}
              onChange={event =>
                setSelectedId(event.target.value)
              }
            >
              <option value="">
                Choose an earthquake
              </option>

              {candidates.map(event => (
                <option key={event.id} value={event.id}>
                  M{event.properties.mag ?? 'N/A'} —{' '}
                  {event.properties.place ?? 'Unknown location'}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            disabled={!selectedId}
            onClick={() =>
              setRevision(previous => previous + 1)
            }
          >
            Reload forecast
          </button>
        </div>
      )}

      {selectedId && (
        <ForecastLoader
          key={`${selectedId}-${revision}`}
          eventId={selectedId}
        />
      )}

      {!selectedId && candidates.length > 0 && (
        <p>
          Select an earthquake to retrieve its
          official forecast.
        </p>
      )}
    </section>
  )
}

export default AftershockForecasts
