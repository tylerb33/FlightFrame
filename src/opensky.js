const axios = require('axios');
const config = require('./config');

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
    const authConfig = {};

    // OpenSky allows anonymous access but authenticated users
    // get higher rate limits. Use credentials if provided.
    if (config.opensky.username && config.opensky.password) {
      authConfig.auth = {
        username: config.opensky.username,
        password: config.opensky.password,
      };
    }

    const response = await axios.get(
      `${config.opensky.baseUrl}/states/all`,
      { params, ...authConfig }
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
