
import { Link } from 'react-router'
import EarthquakeQuickInfo from './EarthquakeQuickInfo.jsx'

function EarthquakeCard({ earthquake }) {
  const { properties, geometry } = earthquake
  const magnitude = properties.mag
  const depth = geometry?.coordinates?.[2]

  const magnitudeClass = !Number.isFinite(magnitude)
    ? 'magnitude-unknown'
    : magnitude >= 6
      ? 'magnitude-high'
      : magnitude >= 4
        ? 'magnitude-medium'
        : 'magnitude-low'

  return (
    <article className="earthquake-card">
      <div className={`magnitude-badge ${magnitudeClass}`}>
        <strong>
          {Number.isFinite(magnitude)
            ? magnitude.toFixed(1)
            : 'N/A'}
        </strong>

        <span>MAG</span>
      </div>

      <div className="earthquake-info">
        <h3>
          <Link
            to={`/earthquake/${encodeURIComponent(earthquake.id)}`}
          >
            {properties.place ?? 'Unknown location'}
          </Link>
        </h3>

        <div className="earthquake-meta">
          <span>
            Depth: {Number.isFinite(depth)
              ? `${depth.toFixed(1)} km`
              : 'Unavailable'}
          </span>

          <span>
            {properties.time == null
              ? 'Time unavailable'
              : new Date(properties.time).toLocaleString()}
          </span>

          <span>
            Status: {properties.status ?? 'Unknown'}
          </span>
        </div>

        <EarthquakeQuickInfo earthquake={earthquake} />

        {properties.url && (
          <a
            href={properties.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View USGS report ↗
          </a>
        )}
      </div>
    </article>
  )
}

export default EarthquakeCard
