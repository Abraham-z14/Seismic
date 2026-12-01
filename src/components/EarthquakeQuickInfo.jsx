
import { useId, useState } from 'react'
import {
  estimateEnergy,
  formatEnergy,
} from '../utils/seismicCalculations.js'
import './EarthquakeQuickInfo.css'

function EarthquakeQuickInfo({ earthquake }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  const properties = earthquake.properties ?? {}
  const depth = earthquake.geometry?.coordinates?.[2]

  const measurements = [
    {
      label: 'Magnitude type',
      value: properties.magType ?? 'Unavailable',
    },
    {
      label: 'Estimated energy',
      value: formatEnergy(
        estimateEnergy(properties.mag)
      ),
    },
    {
      label: 'Depth',
      value: Number.isFinite(depth)
        ? `${depth.toFixed(1)} km`
        : 'Unavailable',
    },
    {
      label: 'Intensity (MMI)',
      value: properties.mmi ?? 'Unavailable',
    },
    {
      label: 'Felt reports',
      value: properties.felt ?? 'Unavailable',
    },
    {
      label: 'Review status',
      value: properties.status ?? 'Unavailable',
    },
  ]

  return (
    <div className="quick-info">
      <button
        type="button"
        className="quick-info-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onPointerEnter={event => {
          if (event.pointerType === 'mouse') {
            setOpen(true)
          }
        }}
        onPointerLeave={event => {
          if (event.pointerType === 'mouse') {
            setOpen(false)
          }
        }}
        onClick={() => setOpen(previous => !previous)}
        onBlur={() => setOpen(false)}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            setOpen(false)
          }
        }}
      >
        <span aria-hidden="true">ⓘ</span>
        Quick information
      </button>

      <div
        id={panelId}
        className="quick-info-panel"
        hidden={!open}
      >
        <h4>Seismic overview</h4>

        <dl>
          {measurements.map(measurement => (
            <div key={measurement.label}>
              <dt>{measurement.label}</dt>
              <dd>{measurement.value}</dd>
            </div>
          ))}
        </dl>

        <small>
          Energy is an approximate calculated value.
        </small>
      </div>
    </div>
  )
}

export default EarthquakeQuickInfo
