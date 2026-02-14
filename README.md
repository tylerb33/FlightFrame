# Flight Tracker Backend

Node.js/Express backend server for the LED flight tracker product.
Devices send their location, this server returns nearby flights enriched with route data.

## Architecture

```
[Device] → GET /flights?lat=X&lon=Y
    → [Express Server]
        → [OpenSky API] for real-time aircraft positions
        → [Redis Cache] for route lookups
            → [Route API (stub → real)] for origin/destination
    ← JSON flight data
```

## Getting Started

### Prerequisites
- Node.js 18+
- Redis (optional but recommended — server degrades gracefully without it)

### Install
```bash
npm install
cp .env.example .env
# Edit .env as needed
```

### Run (development)
```bash
npm run dev
```

### Run (production)
```bash
npm start
```

## Endpoints

### `GET /health`
Returns server status. Use for device connectivity checks.

### `GET /flights?lat={lat}&lon={lon}`
Returns nearby aircraft for a given location.

**Example response:**
```json
{
  "count": 2,
  "location": { "lat": 43.0389, "lon": -87.9065 },
  "radiusMiles": 2,
  "timestamp": "2025-01-01T12:00:00.000Z",
  "flights": [
    {
      "callsign": "DAL1234",
      "latitude": 43.04,
      "longitude": -87.91,
      "altitudeFeet": 32000,
      "velocityMph": 520,
      "headingDegrees": 245,
      "distanceMiles": 0.8,
      "route": {
        "origin": { "iata": "ORD", "city": "Chicago" },
        "destination": { "iata": "LAX", "city": "Los Angeles" }
      }
    }
  ]
}
```

## What's Stubbed (Phase 1)

- **Route lookup** (`src/routeLookup.js`) returns placeholder data.
  Replace `fetchRouteFromApi()` with a real API call to aviationstack,
  ADS-B Exchange, or FlightAware AeroAPI.

## Project Structure

```
src/
├── server.js       Main Express app and startup
├── config.js       Centralised configuration from .env
├── opensky.js      OpenSky Network API integration
├── distance.js     Haversine math and bounding box calculation
└── routeLookup.js  Route data with Redis caching (stub → real)
```
