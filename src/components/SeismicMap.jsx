
import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './SeismicMap.css'

function getMarkerColor(magnitude) {
  if (!Number.isFinite(magnitude)) {
    return '#94a3b8'
  }

  if (magnitude >= 6) return '#fb7185'
  if (magnitude >= 4) return '#fbbf24'

  return '#2dd4bf'
}

function getMarkerRadius(magnitude) {
  if (!Number.isFinite(magnitude)) {
    return 4
  }

  return Math.max(
    4,
    Math.min(18, 4 + magnitude * 1.5)
  )
}

function SeismicMap({ earthquakes, onSelect }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(null)

  const [tileError, setTileError] = useState(false)

  useEffect(() => {
    const map = L.map(containerRef.current, {
      center: [20, 0],
      zoom: 2,
      minZoom: 1,
      maxZoom: 12,
      preferCanvas: true,
    })

    const tiles = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 12,
        noWrap: true,
      }
    )

    tiles.on('tileerror', () => {
      setTileError(true)
    })

    tiles.addTo(map)

    mapRef.current = map
    markersRef.current = L.layerGroup().addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current = null
    }
  }, [])

  useEffect(() => {
    const markers = markersRef.current

    if (!markers) return

    markers.clearLayers()

    for (const earthquake of earthquakes) {
      const coordinates =
        earthquake.geometry?.coordinates ?? []

      const [longitude, latitude, depth] = coordinates

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180
      ) {
        continue
      }

      const properties = earthquake.properties ?? {}
      const magnitude = properties.mag
      const color = getMarkerColor(magnitude)

      const marker = L.circleMarker(
        [latitude, longitude],
        {
          radius: getMarkerRadius(magnitude),
          color,
          fillColor: color,
          fillOpacity: 0.65,
          weight: 1.5,
        }
      )

      const tooltip = document.createElement('div')

      const title = document.createElement('strong')
      title.textContent =
        properties.place ?? 'Unknown location'

      const details = document.createElement('div')

      const magnitudeText = Number.isFinite(magnitude)
        ? magnitude.toFixed(1)
        : 'N/A'

      const depthText = Number.isFinite(depth)
        ? `${depth.toFixed(1)} km`
        : 'Unavailable'

      details.textContent =
        `Magnitude: ${magnitudeText} | Depth: ${depthText}`

      tooltip.append(title, details)

      marker.bindTooltip(tooltip, {
        direction: 'top',
        sticky: true,
        className: 'seismic-tooltip',
      })

      marker.on('click', () => {
        onSelect(earthquake.id)
      })

      marker.addTo(markers)
    }

    return () => {
      markers.clearLayers()
    }
  }, [earthquakes, onSelect])

  function resetMap() {
    mapRef.current?.setView([20, 0], 2, {
      animate: false,
    })
  }

  return (
    <div className="seismic-map-wrapper">
      <div className="map-toolbar">
        <span>Global seismic activity</span>

        <button type="button" onClick={resetMap}>
          Reset map view
        </button>
      </div>

      {tileError && (
        <p role="status">
          Some base map tiles could not be loaded.
          Earthquake data may still be available.
        </p>
      )}

      <div
        ref={containerRef}
        className="seismic-map"
        aria-label="Interactive global earthquake map"
      />

      <div className="map-legend">
        <span>
          <i style={{ background: '#2dd4bf' }} />
          Below M4
        </span>

        <span>
          <i style={{ background: '#fbbf24' }} />
          M4 to below M6
        </span>

        <span>
          <i style={{ background: '#fb7185' }} />
          M6 and above
        </span>

        <span>
          <i style={{ background: '#94a3b8' }} />
          Unknown
        </span>
      </div>
    </div>
  )
}

export default SeismicMap
