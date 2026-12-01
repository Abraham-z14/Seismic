
# Seismic

### Global Earthquake Activity Monitor

Seismic is an interactive React application that makes global
earthquake data accessible through geographical visualization,
scientific comparisons, historical activity analysis, and
official USGS aftershock forecasts.

This application was developed as part of a software engineering
capstone project focused on React and external API integration.

## Features

- **Dashboard:** Summary statistics and recent seismic activity.
- **Explore:** Search, filter, and sort earthquake records.
- **Locations:** Alphabetical geographical directory with
  regional statistics.
- **Compare:** Compare earthquake magnitude, depth, estimated
  energy release, and amplitude ratios.
- **World Map:** Interactive geographical visualization with
  magnitude-based markers, zooming, panning, and event previews.
- **Outlook:** Historical activity charts, magnitude distributions,
  and official USGS aftershock probabilities when available.
- **Event Details:** Individual earthquake analysis, coordinates,
  scientific measurements, and official USGS report links.
- **Quick Information:** Expandable event previews supporting
  mouse, keyboard, and touch interaction.

## Technologies

- React
- JavaScript (ES6+)
- Vite
- React Router
- Leaflet
- OpenStreetMap
- CSS
- SVG
- Git and GitHub

## Getting Started

### Prerequisites

- Node.js compatible with the project's Vite version
- npm
- Git
- Internet connection for earthquake data and map tiles

### Installation

After cloning or downloading the repository, open its root
directory in a terminal.

Install the dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the local address displayed in the terminal, normally:

http://localhost:5173/

No API key or backend server is required.

### Production Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Code Quality

```bash
npm run lint
npm audit
```

## API Integration

Seismic retrieves public earthquake data from the United States
Geological Survey (USGS).

Base summary feed URL:

https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/

| Endpoint | Purpose |
|---|---|
| all_hour.geojson | Past hour |
| all_day.geojson | Past 24 hours |
| all_week.geojson | Past seven days |
| all_month.geojson | Past 30 days |

Individual event details:

https://earthquake.usgs.gov/earthquakes/feed/v1.0/detail/{eventId}.geojson

Official aftershock forecasts are retrieved from the forecast.json
content associated with qualifying USGS oaf products.

The application requests forecast details on demand rather than
requesting individual forecasts for every earthquake record.

Geographical map data is provided by OpenStreetMap and displayed
using Leaflet.

## Project Architecture

```text
src/
├── components/
│   ├── AftershockForecasts.jsx
│   ├── EarthquakeCard.jsx
│   ├── EarthquakeQuickInfo.jsx
│   ├── ErrorBoundary.jsx
│   ├── FilterControls.jsx
│   ├── Navbar.jsx
│   └── SeismicMap.jsx
├── hooks/
│   └── useEarthquakes.js
├── pages/
│   ├── Compare.jsx
│   ├── Dashboard.jsx
│   ├── EarthquakeDetails.jsx
│   ├── Explore.jsx
│   ├── Locations.jsx
│   ├── Outlook.jsx
│   └── WorldMap.jsx
├── services/
│   ├── aftershockApi.js
│   └── earthquakeApi.js
├── utils/
│   ├── activityAnalysis.js
│   ├── earthquakeFilters.js
│   ├── locationGroups.js
│   └── seismicCalculations.js
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

The application separates API services, reusable components,
state management, analytical calculations, and page-level
presentation. Dedicated stylesheets support maintainability.

## Scientific Methodology

### Estimated Seismic Energy

Energy is approximated using the magnitude-energy relationship:

E = 10^(1.5M + 4.8)

Where E represents estimated energy in joules and M represents
reported earthquake magnitude.

### Magnitude Comparison

For an absolute magnitude difference of d:

- Approximate amplitude ratio: 10^d
- Approximate energy ratio: 10^(1.5d)

These relationships do not directly measure force, damage,
or shaking experienced at a specific location.

### Historical Activity Analysis

The Outlook page compares two consecutive seven-day periods
using complete UTC calendar days from the monthly USGS feed.

The current incomplete UTC day and non-earthquake events are
excluded from this historical analysis.

### Aftershock Forecasts

Official probabilities are retrieved from published USGS
forecast products. Seismic does not generate its own forecasts.

Forecast intervals, magnitude thresholds, uncertainty ranges,
and expiration information are displayed when available.

## Performance Optimization

Several optimizations were implemented during development:

- Lazy loading of the World Map and Leaflet dependency.
- Code splitting to reduce the initial JavaScript bundle.
- Client-side pagination of earthquake records.
- Memoized filtering and statistical calculations.
- Canvas-rendered earthquake markers.
- Request cancellation using AbortController.

During optimization, the initial JavaScript bundle decreased
from 450.82 kB to 301.34 kB, approximately 33.2%.

The compressed initial JavaScript bundle decreased from
137.16 kB to 93.39 kB.

The Dashboard initially renders a maximum of 20 earthquake
cards while retaining the full dataset for its calculations.

These measurements represent development-stage production
builds, not measured improvements in page loading time.

## Testing and Reliability

Development verification included:

- JavaScript assertion-based calculation tests.
- Manual browser functionality tests.
- Network failure and recovery testing.
- Empty and missing data handling.
- Invalid event ID handling.
- Failed JavaScript module recovery.
- Forecast expiration testing using simulated data.
- Keyboard navigation and focus testing.
- Mobile, tablet, and desktop layouts.
- ESLint, production builds, and dependency audits.

The cumulative development verification record contains more
than 200 successful manual checks and test groups, including
some overlapping regression checks.

## Development Challenges

### External API Reliability

External requests can fail or return incomplete information.
Loading states, error messages, request cancellation, and
missing-value handling were implemented to improve reliability.

### Geographical Normalization

USGS location descriptions sometimes use different labels
for the same region. Confirmed aliases, such as CA and
California, are normalized when grouping events.

### Application Performance

Interactive mapping increased the application bundle size.
Lazy loading and incremental rendering were introduced to
reduce unnecessary initial downloads and component rendering.

### Scientific Accuracy

Earthquake forecasting requires careful interpretation.
The application distinguishes historical observations,
approximate calculations, and official USGS probabilities.

## Known Limitations

- Recorded events do not represent every earthquake worldwide.
- Data may change as USGS updates and reviews its catalog.
- Location groups are derived from reported descriptions,
  not verified administrative boundaries.
- Energy and amplitude comparisons are approximate.
- Map tiles require an internet connection and an available
  external tile service.
- Overlapping map markers may require zooming.
- Official aftershock forecasts are not available for every event.
- Forecast expiration checks reflect the time of retrieval.
- Navigation may reset page-specific filters and selections.
- Data is retrieved on demand rather than continuously polled.

Seismic is an educational and informational application.
It is not an emergency warning system and cannot predict
the exact time, location, or magnitude of future earthquakes.

## Data Sources and Credits

- USGS Earthquake Hazards Program:
  https://earthquake.usgs.gov/

- USGS GeoJSON Summary Feed:
  https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php

- Leaflet:
  https://leafletjs.com/

- OpenStreetMap contributors:
  https://www.openstreetmap.org/copyright

## Author

Abraham Zarate

Software Engineering Capstone — Project 1
