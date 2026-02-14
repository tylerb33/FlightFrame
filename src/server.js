const express = require('express');
const { createClient } = require('redis');
const config = require('./config');
const { getAircraftInBoundingBox } = require('./opensky');
const { getBoundingBox, getDistanceMiles } = require('./distance');
const { getFlightRoute, setRedisClient } = require('./routeLookup');

const app = express();
app.use(express.json());

// ---------------------------------------------------------------------------
// Redis setup
// ---------------------------------------------------------------------------
async function setupRedis() {
  const client = createClient({
    url: config.redis.url,
    socket: { reconnectStrategy: false },
  });
  client.on('error', err => console.warn('Redis error:', err.message));
  client.on('connect', () => console.log('Redis connected'));

  try {
    await client.connect();
    setRedisClient(client);
    return client;
  } catch (err) {
    console.warn('Redis unavailable - running without cache:', err.message);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Core flight lookup logic
// ---------------------------------------------------------------------------

/**
 * Given a device's lat/lon, find all nearby airborne aircraft
 * and enrich each one with route data.
 */
async function getNearbyFlights(lat, lon) {
  const radiusMiles = config.search.radiusMiles;
  const boundingBox = getBoundingBox(lat, lon, radiusMiles);

  // Step 1: Get all aircraft in the bounding box from OpenSky
  const aircraft = await getAircraftInBoundingBox(boundingBox);

  // Step 2: Filter to only aircraft within our actual radius
  // (Bounding box is square, we want a circle)
  const nearby = aircraft.filter(plane => {
    const dist = getDistanceMiles(lat, lon, plane.latitude, plane.longitude);
    plane.distanceMiles = Math.round(dist * 10) / 10; // 1 decimal place
    return dist <= radiusMiles;
  });

  // Step 3: Enrich each aircraft with route data (cached in Redis)
  const enriched = await Promise.all(
    nearby.map(async plane => {
      const route = await getFlightRoute(plane.callsign);
      return { ...plane, route };
    })
  );

  // Step 4: Sort by distance (closest first)
  return enriched.sort((a, b) => a.distanceMiles - b.distanceMiles);
}

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------

/**
 * Health check endpoint.
 * Useful for monitoring and for the device to verify connectivity.
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * Primary device endpoint.
 * Devices call this with their location and receive nearby flights.
 *
 * Query params:
 *   lat  - Device latitude
 *   lon  - Device longitude
 *
 * Example:
 *   GET /flights?lat=43.0389&lon=-87.9065
 */
app.get('/flights', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lon = parseFloat(req.query.lon);

  if (isNaN(lat) || isNaN(lon)) {
    return res.status(400).json({
      error: 'Missing or invalid lat/lon query parameters',
      example: '/flights?lat=43.0389&lon=-87.9065',
    });
  }

  try {
    const flights = await getNearbyFlights(lat, lon);
    res.json({
      count: flights.length,
      location: { lat, lon },
      radiusMiles: config.search.radiusMiles,
      timestamp: new Date().toISOString(),
      flights,
    });
  } catch (error) {
    console.error('Error fetching flights:', error.message);
    res.status(500).json({ error: 'Failed to fetch flight data' });
  }
});

// ---------------------------------------------------------------------------
// Server startup
// ---------------------------------------------------------------------------
async function start() {
  await setupRedis();

  app.listen(config.port, () => {
    console.log(`\nFlight Tracker Backend running on port ${config.port}`);
    console.log(`Health check: http://localhost:${config.port}/health`);
    console.log(
      `Test endpoint: http://localhost:${config.port}/flights?lat=43.0389&lon=-87.9065\n`
    );
  });
}

start();
