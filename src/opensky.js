const axios = require('axios');
const config = require('./config');

// --- OAuth2 token cache ---
let cachedToken = null;
let tokenExpiresAt = 0;

/**
 * Get an OAuth2 access token using client credentials flow.
 * Caches the token and refreshes 60s before expiry.
 */
async function getAccessToken() {
  const { clientId, clientSecret, tokenUrl } = config.opensky;

  if (!clientId || !clientSecret) return null;

  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const response = await axios.post(tokenUrl, new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
  }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 5000,
  });

  cachedToken = response.data.access_token;
  // Refresh 60s before actual expiry (tokens last ~30min)
  tokenExpiresAt = Date.now() + (response.data.expires_in - 60) * 1000;
  console.log('OpenSky token acquired');
  return cachedToken;
}

// OpenSky returns aircraft as arrays. These are the index positions
// for the fields we care about. Full docs at:
// https://openskynetwork.github.io/opensky-api/rest.html
const FIELD = {
  ICAO24: 0,       // Unique transponder ID
  CALLSIGN: 1,     // Flight number / callsign
  ORIGIN_COUNTRY: 2,
  LONGITUDE: 5,
  LATITUDE: 6,
  ALTITUDE: 7,     // Altitude in meters (baro)
  ON_GROUND: 8,    // Boolean - filter these out
  VELOCITY: 9,     // Speed in m/s
  HEADING: 10,     // Track in degrees
};

/**
 * Fetch all aircraft currently within a bounding box from OpenSky.
 * Returns a clean array of aircraft objects, filtering out:
 *   - Aircraft on the ground
 *   - Aircraft with no position data
 *   - Aircraft with no callsign
 */
async function getAircraftInBoundingBox({ lamin, lamax, lomin, lomax }) {
  try {
    const params = { lamin, lamax, lomin, lomax };
    const headers = {};

    // Use OAuth2 token if client credentials are configured.
    // Anonymous access still works but has stricter rate limits.
    const token = await getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await axios.get(
      `${config.opensky.baseUrl}/states/all`,
      { params, headers, timeout: 10000 }
    );

    const states = response.data?.states;
    if (!states || states.length === 0) return [];

    return states
      .filter(aircraft => {
        const onGround = aircraft[FIELD.ON_GROUND];
        const lat = aircraft[FIELD.LATITUDE];
        const lon = aircraft[FIELD.LONGITUDE];
        const callsign = aircraft[FIELD.CALLSIGN]?.trim();

        // Only include airborne aircraft with a valid position and callsign
        return !onGround && lat !== null && lon !== null && callsign;
      })
      .map(aircraft => ({
        icao24: aircraft[FIELD.ICAO24],
        callsign: aircraft[FIELD.CALLSIGN].trim(),
        originCountry: aircraft[FIELD.ORIGIN_COUNTRY],
        latitude: aircraft[FIELD.LATITUDE],
        longitude: aircraft[FIELD.LONGITUDE],
        altitudeMeters: aircraft[FIELD.ALTITUDE],
        altitudeFeet: aircraft[FIELD.ALTITUDE]
          ? Math.round(aircraft[FIELD.ALTITUDE] * 3.28084)
          : null,
        velocityMph: aircraft[FIELD.VELOCITY]
          ? Math.round(aircraft[FIELD.VELOCITY] * 2.23694)
          : null,
        headingDegrees: aircraft[FIELD.HEADING],
      }));
  } catch (error) {
    if (error.response?.status === 429) {
      console.warn('OpenSky rate limit hit - backing off');
    } else {
      console.error('OpenSky API error:', error.message);
    }
    return [];
  }
}

module.exports = { getAircraftInBoundingBox };
