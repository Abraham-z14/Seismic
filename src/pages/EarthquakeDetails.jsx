
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  fetchEarthquakeDetails,
} from '../services/earthquakeApi.js'
import {
  estimateEnergy,
  formatEnergy,
} from '../utils/seismicCalculations.js'

function DetailMetric({ label, value }) {
  return (
    <div className="detail-metric">
      <span>{label}</span>
      <strong>{value ?? 'Unavailable'}</strong>
    </div>
  )
}

function EarthquakeDetails() {
  const { id } = useParams()

  const [earthquake, setEarthquake] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDetails() {
      try {
        const data = await fetchEarthquakeDetails(
          id,
          controller.signal
        )

        if (!controller.signal.aborted) {
          setEarthquake(data)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message)
        }
      }
    }

    loadDetails()

    return () => controller.abort()
  }, [id])

  if (error) {
    return (
      <section>
        <Link to="/explore">← Back to Explore</Link>
        <p role="alert">{error}</p>
      </section>
    )
  }

  if (!earthquake) {
    return (
      <p role="status">Loading earthquake details...</p>
    )
  }

  const { properties, geometry } = earthquake

  const [longitude, latitude, depth] =
    geometry.coordinates ?? []

  const magnitude = properties.mag
  const energy = estimateEnergy(magnitude)

  const magnitudeClass = !Number.isFinite(magnitude)
    ? 'magnitude-unknown'
    : magnitude >= 6
      ? 'magnitude-high'
      : magnitude >= 4
        ? 'magnitude-medium'
        : 'magnitude-low'

  const products = Object.keys(properties.products ?? {})

  return (
    <section className="details-page">
      <Link to="/explore" className="back-link">
        ← Back to Explore
      </Link>

      <p className="eyebrow">Earthquake analysis</p>

      <h2>{properties.place ?? 'Unknown location'}</h2>

      <p>
        {properties.time == null
          ? 'Time unavailable'
          : new Date(properties.time).toLocaleString()}
      </p>

      <div className="magnitude-hero">
        <span>
          Magnitude · {properties.magType ?? 'Unknown type'}
        </span>

        <strong className={magnitudeClass}>
          {magnitude?.toFixed(1) ?? 'N/A'}
        </strong>

        <svg
          className="seismic-wave"
          viewBox="0 0 320 70"
          aria-hidden="true"
        >
          <path
            d="M0 35 H55 L65 31 L75 39 L85 35 H105
               L115 20 L125 52 L135 5 L145 65
               L155 15 L165 48 L175 27 L185 42
               L195 35 H320"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>

        <small>Decorative waveform</small>
      </div>

      <div className="details-grid">
        <DetailMetric
          label="Depth"
          value={Number.isFinite(depth)
            ? `${depth.toFixed(1)} km`
            : null}
        />

        <DetailMetric
          label="Estimated energy"
          value={formatEnergy(energy)}
        />

        <DetailMetric
          label="Latitude"
          value={Number.isFinite(latitude)
            ? `${latitude.toFixed(3)}°`
            : null}
        />

        <DetailMetric
          label="Longitude"
          value={Number.isFinite(longitude)
            ? `${longitude.toFixed(3)}°`
            : null}
        />

        <DetailMetric
          label="Instrumental intensity (MMI)"
          value={properties.mmi}
        />

        <DetailMetric
          label="Reported intensity (CDI)"
          value={properties.cdi}
        />

        <DetailMetric
          label="Felt reports"
          value={properties.felt}
        />

        <DetailMetric
          label="Review status"
          value={properties.status}
        />

        <DetailMetric
          label="Event type"
          value={properties.type}
        />

        <DetailMetric
          label="Tsunami flag"
          value={properties.tsunami === 1
            ? 'Flagged by USGS'
            : properties.tsunami === 0
              ? 'Not flagged'
              : 'Unavailable'}
        />
      </div>

      <div className="detail-panel">
        <h3>Available scientific products</h3>

        {products.length > 0 ? (
          <div className="product-list">
            {products.map(product => (
              <span key={product}>{product}</span>
            ))}
          </div>
        ) : (
          <p>No additional products available.</p>
        )}
      </div>

      <div className="detail-panel">
        <h3>Scientific notes</h3>

        <p>
          Energy is calculated using an approximate
          magnitude-energy relationship. It is not a
          direct measurement of force or local shaking.
        </p>

        <p>
          The tsunami flag is not an official warning
          or confirmation of safety.
        </p>
      </div>

      <p>Event ID: {earthquake.id}</p>

      {properties.url && (
        <a
          className="report-link"
          href={properties.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          View official USGS report ↗
        </a>
      )}
    </section>
  )
}

export default EarthquakeDetails
