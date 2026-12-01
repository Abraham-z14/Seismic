
import { useMemo } from 'react'
import { useEarthquakes } from '../hooks/useEarthquakes.js'
import { analyzeActivity } from '../utils/activityAnalysis.js'
import EarthquakeCard from '../components/EarthquakeCard.jsx'
import './Outlook.css'

const DISTRIBUTION_LABELS = [
  ['below2', 'Below M2', '#2dd4bf'],
  ['magnitude2to4', 'M2 to below M4', '#60a5fa'],
  ['magnitude4to6', 'M4 to below M6', '#fbbf24'],
  ['magnitude6plus', 'M6 and above', '#fb7185'],
  ['unknown', 'Unknown magnitude', '#94a3b8'],
]

function OutlookMetric({ label, value, description }) {
  return (
    <div className="outlook-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </div>
  )
}

function ActivityChart({ days }) {
  const width = 760
  const height = 280
  const left = 50
  const top = 20
  const bottom = 220
  const chartHeight = bottom - top

  const maximum = Math.max(
    1,
    ...days.map(day => day.count)
  )

  const scaleMax = Math.max(
    100,
    Math.ceil(maximum / 100) * 100
  )

  const spacing = (width - left - 20) / days.length
  const barWidth = spacing * 0.65

  return (
    <div className="outlook-panel">
      <h3>Daily earthquake frequency</h3>

      <p>Fourteen complete UTC calendar days.</p>

      <div className="activity-chart-scroll">
        <svg
          className="activity-chart"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Daily recorded earthquake counts over fourteen days"
        >
          {Array.from({ length: 5 }, (_, index) => {
            const value = scaleMax * index / 4
            const y = bottom -
              (value / scaleMax) * chartHeight

            return (
              <g key={index}>
                <line
                  x1={left}
                  x2={width - 10}
                  y1={y}
                  y2={y}
                  stroke="#334155"
                  strokeDasharray="4 4"
                />

                <text
                  x={left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11"
                >
                  {value.toFixed(0)}
                </text>
              </g>
            )
          })}

          {days.map((day, index) => {
            const barHeight =
              (day.count / scaleMax) * chartHeight

            const x = left +
              index * spacing +
              (spacing - barWidth) / 2

            return (
              <g key={day.date}>
                <rect
                  className="activity-bar"
                  x={x}
                  y={bottom - barHeight}
                  width={barWidth}
                  height={barHeight}
                  rx="4"
                  fill={index < 7 ? '#64748b' : '#2dd4bf'}
                >
                  <title>
                    {day.date}: {day.count} earthquakes
                  </title>
                </rect>

                <text
                  x={x + barWidth / 2}
                  y={bottom - barHeight - 8}
                  fill="#e2e8f0"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {day.count}
                </text>

                <text
                  x={x + barWidth / 2}
                  y={bottom + 20}
                  fill="#94a3b8"
                  fontSize="10"
                  textAnchor="middle"
                >
                  {day.date.slice(5)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="outlook-legend">
        <span>
          <i style={{ background: '#64748b' }} />
          Previous seven days
        </span>

        <span>
          <i style={{ background: '#2dd4bf' }} />
          Recent seven days
        </span>
      </div>

      <details className="outlook-data">
        <summary>View daily data table</summary>

        <table>
          <thead>
            <tr>
              <th scope="col">Date (UTC)</th>
              <th scope="col">Events</th>
              <th scope="col">Peak magnitude</th>
            </tr>
          </thead>

          <tbody>
            {days.map(day => (
              <tr key={day.date}>
                <td>{day.date}</td>
                <td>{day.count}</td>
                <td>
                  {day.maxMagnitude?.toFixed(1) ?? 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

function MagnitudeDistribution({ distribution, total }) {
  return (
    <div className="outlook-panel">
      <h3>Magnitude distribution</h3>
      <p>Earthquakes recorded during the recent seven days.</p>

      <div className="distribution-list">
        {DISTRIBUTION_LABELS.map(([key, label, color]) => {
          const count = distribution[key]

          const percentage = total > 0
            ? count / total * 100
            : 0

          return (
            <div className="distribution-item" key={key}>
              <div className="distribution-label">
                <span>{label}</span>

                <strong>
                  {count.toLocaleString()}
                  {' · '}
                  {percentage.toFixed(2)}%
                </strong>
              </div>

              <div
                className="distribution-track"
                aria-hidden="true"
              >
                <div
                  className="distribution-fill"
                  style={{
                    width: `${percentage}%`,
                    background: color,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Outlook() {
  const {
    earthquakes,
    loading,
    error,
    metadata,
  } = useEarthquakes('month')

  const generated = metadata?.generated

  const analysis = useMemo(() => {
    if (!Number.isFinite(generated)) {
      return null
    }

    return analyzeActivity(earthquakes, generated)
  }, [earthquakes, generated])

  return (
    <section className="outlook-page">
      <p className="eyebrow">Historical activity analysis</p>
      <h2>Seismic Activity Outlook</h2>

      <p>
        Examine recent earthquake frequency, magnitude
        distribution, and historical changes in
        recorded seismic activity.
      </p>

      {loading && (
        <p role="status">Analyzing seismic activity...</p>
      )}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && !analysis && (
        <p role="alert">
          Analysis unavailable because the feed
          generation time is missing.
        </p>
      )}

      {!loading && !error && analysis && (
        <>
          <p>
            Feed generated:{' '}
            {new Date(generated).toLocaleString()}
          </p>

          <div className="outlook-metrics">
            <OutlookMetric
              label="Recent seven days"
              value={analysis.recentCount.toLocaleString()}
              description={
                `${analysis.days[7].date} — ${analysis.days[13].date}`
              }
            />

            <OutlookMetric
              label="Previous seven days"
              value={analysis.previousCount.toLocaleString()}
              description={
                `${analysis.days[0].date} — ${analysis.days[6].date}`
              }
            />

            <OutlookMetric
              label="Daily average"
              value={analysis.dailyAverage.toFixed(1)}
              description="Recent seven-day period"
            />

            <OutlookMetric
              label="Recorded activity change"
              value={
                analysis.percentageChange == null
                  ? 'Unavailable'
                  : `${analysis.percentageChange > 0 ? '+' : ''}${analysis.percentageChange.toFixed(2)}%`
              }
              description="Compared with the previous period"
            />
          </div>

          {analysis.recentCount === 0 &&
            analysis.previousCount === 0 && (
              <p role="status">
                No earthquakes were recorded in either
                analyzed period within this feed.
              </p>
            )}

          <ActivityChart days={analysis.days} />

          <MagnitudeDistribution
            distribution={analysis.distribution}
            total={analysis.recentCount}
          />

          <div className="outlook-panel">
            <h3>Historical assessment</h3>

            <p>
              {analysis.trend === 'higher'
                ? 'More earthquakes were recorded during the recent period than during the previous period.'
                : analysis.trend === 'lower'
                  ? 'Fewer earthquakes were recorded during the recent period than during the previous period.'
                  : 'Both periods contained the same number of recorded earthquakes.'}
            </p>

            <p className="outlook-note">
              Changes in recorded earthquake frequency
              do not establish changes in future
              earthquake probability.
            </p>
          </div>

          <div className="outlook-panel">
            <h3>Highest recent magnitude</h3>

            {analysis.strongest ? (
              <EarthquakeCard
                earthquake={analysis.strongest}
              />
            ) : (
              <p>No qualifying magnitude data available.</p>
            )}
          </div>

          <div className="outlook-panel">
            <h3>Official aftershock forecasts</h3>

            <p>
              Event-specific USGS forecast integration
              is not yet available in Seismic.
            </p>

            <a
              href="https://earthquake.usgs.gov/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit the USGS Earthquake Hazards Program ↗
            </a>
          </div>

          <div className="outlook-panel">
            <h3>Methodology and limitations</h3>

            <p>
              Analysis uses two consecutive seven-day
              periods from the USGS monthly earthquake
              feed. The current incomplete UTC day
              and non-earthquake events are excluded.
            </p>

            <p>
              Detection coverage, reporting delays,
              and catalog revisions can influence
              recorded event counts.
            </p>

            <p>
              This application provides descriptive
              historical analysis, not earthquake
              predictions or emergency warnings.
            </p>
          </div>
        </>
      )}
    </section>
  )
}

export default Outlook
