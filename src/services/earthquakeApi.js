
const BASE_URL =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary'

const FEEDS = {
  hour: 'all_hour.geojson',
  day: 'all_day.geojson',
  week: 'all_week.geojson',
  month: 'all_month.geojson',
}

export async function fetchEarthquakes(period = 'day', signal) {
  if (!Object.hasOwn(FEEDS, period)) {
    throw new Error('Invalid earthquake feed period.')
  }

  const response = await fetch(
    `${BASE_URL}/${FEEDS[period]}`,
    { signal }
  )

  if (!response.ok) {
    throw new Error(`USGS request failed: HTTP ${response.status}`)
  }

  const data = await response.json()

  if (!Array.isArray(data.features)) {
    throw new Error('Invalid earthquake data received.')
  }

  return data
}
