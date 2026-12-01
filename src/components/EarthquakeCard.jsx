
function EarthquakeCard({ earthquake }) {
  const { properties, geometry } = earthquake
  const depth = geometry?.coordinates?.[2]

  return (
    <article className="earthquake-card">
      <h2>{properties.place ?? 'Unknown location'}</h2>

      <p>
        Magnitude: {properties.mag?.toFixed(1) ?? 'Unavailable'}
      </p>

      <p>
        Depth: {depth == null ? 'Unavailable' : `${depth.toFixed(1)} km`}
      </p>

      <p>
        Time: {new Date(properties.time).toLocaleString()}
      </p>

      <p>Status: {properties.status ?? 'Unknown'}</p>

      <a
        href={properties.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        View USGS report
      </a>
    </article>
  )
}

export default EarthquakeCard
