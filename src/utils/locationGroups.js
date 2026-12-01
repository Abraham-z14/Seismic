
const LOCATION_ALIASES = new Map([
  ['ca', 'California'],
  ['california', 'California'],
  ['mx', 'Mexico'],
  ['mexico', 'Mexico'],
])

export function getLocationGroup(place) {
  if (typeof place !== 'string' || !place.trim()) {
    return 'Unknown location'
  }

  const parts = place
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)

  const label = parts[parts.length - 1]

  if (!label) {
    return 'Unknown location'
  }

  return LOCATION_ALIASES.get(
    label.toLowerCase()
  ) ?? label
}

export function groupEarthquakesByLocation(earthquakes) {
  const groups = new Map()

  for (const earthquake of earthquakes) {
    const name = getLocationGroup(
      earthquake.properties?.place
    )

    if (!groups.has(name)) {
      groups.set(name, {
        name,
        earthquakes: [],
      })
    }

    groups.get(name).earthquakes.push(earthquake)
  }

  return Array.from(groups.values())
    .map(group => {
      const magnitudes = group.earthquakes
        .map(event => event.properties?.mag)
        .filter(Number.isFinite)

      const depths = group.earthquakes
        .map(event => event.geometry?.coordinates?.[2])
        .filter(Number.isFinite)

      return {
        ...group,

        count: group.earthquakes.length,

        maxMagnitude: magnitudes.length
          ? Math.max(...magnitudes)
          : null,

        averageMagnitude: magnitudes.length
          ? magnitudes.reduce((sum, mag) => sum + mag, 0) /
            magnitudes.length
          : null,

        averageDepth: depths.length
          ? depths.reduce((sum, depth) => sum + depth, 0) /
            depths.length
          : null,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}
