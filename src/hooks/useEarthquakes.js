
import { useEffect, useState } from 'react'
import { fetchEarthquakes } from '../services/earthquakeApi.js'

export function useEarthquakes(period = 'day') {
  const [earthquakes, setEarthquakes] = useState([])
  const [metadata, setMetadata] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadEarthquakes() {
      setLoading(true)
      setError(null)

      try {
        const data = await fetchEarthquakes(
          period,
          controller.signal
        )

        if (!controller.signal.aborted) {
          setEarthquakes(data.features)
          setMetadata(data.metadata)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message)
          setEarthquakes([])
          setMetadata(null)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadEarthquakes()

    return () => controller.abort()
  }, [period])

  return {
    earthquakes,
    metadata,
    loading,
    error,
  }
}
