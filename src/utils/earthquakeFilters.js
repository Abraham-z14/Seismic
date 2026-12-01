
export const DEFAULT_FILTERS = {
  search: '',
  period: 'day',
  magnitude: 'all',
  sort: 'recent',
}

export function filterEarthquakes(earthquakes, filters) {
  const search = filters.search.trim().toLowerCase()

  const results = earthquakes.filter(earthquake => {
    const properties = earthquake.properties
    const place = (properties.place ?? '').toLowerCase()
    const magnitude = properties.mag

    const matchesSearch = place.includes(search)

    const matchesMagnitude =
      filters.magnitude === 'all' ||
      (
        Number.isFinite(magnitude) &&
        magnitude >= Number(filters.magnitude)
      )

    return matchesSearch && matchesMagnitude
  })

  return results.sort((a, b) => {
    switch (filters.sort) {
      case 'oldest':
        return a.properties.time - b.properties.time

      case 'magnitude':
        return (
          (b.properties.mag ?? -Infinity) -
          (a.properties.mag ?? -Infinity)
        )

      case 'depth':
        return (
          (b.geometry?.coordinates?.[2] ?? -Infinity) -
          (a.geometry?.coordinates?.[2] ?? -Infinity)
        )

      case 'recent':
      default:
        return b.properties.time - a.properties.time
    }
  })
}
