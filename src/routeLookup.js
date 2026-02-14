const axios = require('axios');
const config = require('./config');
const { getCityByIata } = require('./airports');

let redisClient = null;

/**
 * Inject the Redis client. Called once at server startup.
 * This pattern avoids circular dependencies and makes testing easier.
 */
function setRedisClient(client) {
  redisClient = client;
}

/**
 * Look up origin and destination for a given callsign.
 * Checks Redis cache first — only hits aviationstack on a miss.
 */
async function getFlightRoute(callsign) {
  const cacheKey = `route:${callsign}`;

  // --- Cache check ---
  if (redisClient) {
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log(`Cache hit: ${callsign}`);
        return JSON.parse(cached);
      }
    } catch (err) {
      console.warn('Redis read error:', err.message);
    }
  }

  // --- API call ---
  console.log(`Cache miss - looking up route for: ${callsign}`);
  const routeData = await fetchRouteFromApi(callsign);

  // --- Cache the result ---
  if (redisClient && routeData) {
    try {
      await redisClient.setEx(
        cacheKey,
        config.cache.routeTtlSeconds,
        JSON.stringify(routeData)
      );
    } catch (err) {
      console.warn('Redis write error:', err.message);
    }
  }

  return routeData;
}

/**
 * Fetch route data from the aviationstack API for a given callsign.
 * Callsigns from OpenSky are ICAO format (e.g. 'AAL100').
 *
 * @param {string} callsign - ICAO flight callsign
 * @returns {Object|null} Route object with origin/destination, or null if unavailable
 */
async function fetchRouteFromApi(callsign) {
  const { apiKey, baseUrl } = config.aviationstack;

  if (!apiKey) {
    console.warn('AVIATIONSTACK_API_KEY not set — skipping route lookup');
    return null;
  }

  try {
    const response = await axios.get(`${baseUrl}/flights`, {
      params: {
        access_key: apiKey,
        flight_icao: callsign.trim(),
        limit: 1,
      },
      timeout: 5000,
    });

    const flight = response.data?.data?.[0];
    if (!flight) {
      console.log(`No route data found for: ${callsign}`);
      return null;
    }

    const depIata = flight.departure?.iata;
    const arrIata = flight.arrival?.iata;

    if (!depIata || !arrIata) {
      console.log(`Incomplete route data for: ${callsign}`);
      return null;
    }

    return {
      origin: {
        iata: depIata,
        name: flight.departure.airport || null,
        city: getCityByIata(depIata) || flight.departure.timezone?.split('/')?.pop()?.replace(/_/g, ' ') || null,
      },
      destination: {
        iata: arrIata,
        name: flight.arrival.airport || null,
        city: getCityByIata(arrIata) || flight.arrival.timezone?.split('/')?.pop()?.replace(/_/g, ' ') || null,
      },
    };
  } catch (err) {
    console.error(`Route lookup failed for ${callsign}:`, err.message);
    return null;
  }
}

module.exports = { getFlightRoute, setRedisClient };
