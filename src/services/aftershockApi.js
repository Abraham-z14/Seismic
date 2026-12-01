
import { fetchEarthquakeDetails } from './earthquakeApi.js'

export function findForecastEvents(earthquakes) {
  return earthquakes.filter(event => {
    const types = event.properties?.types

    return (
      typeof types === 'string' &&
      types.split(',').includes('oaf')
    )
  })
}

export async function fetchAftershockForecast(id, signal) {
  const earthquake = await fetchEarthquakeDetails(id, signal)

  const products = earthquake.properties?.products?.oaf ?? []

  const product = products.find(
    item => item.status !== 'DELETE'
  )

  if (!product) {
    return null
  }

  const forecastUrl =
    product.contents?.['forecast.json']?.url

  if (!forecastUrl) {
    throw new Error('Official forecast file is unavailable.')
  }

  const url = new URL(forecastUrl)

  if (url.origin !== 'https://earthquake.usgs.gov') {
    throw new Error('Unexpected forecast data source.')
  }

  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(
      `Forecast request failed: HTTP ${response.status}`
    )
  }

  const data = await response.json()

  if (!data || !Array.isArray(data.forecast)) {
    throw new Error('Invalid aftershock forecast data.')
  }

  return {
    earthquake,
    forecast: data,
    source: product.source,
    updatedAt: product.updateTime,
    forecastUrl: url.href,
  }
}
