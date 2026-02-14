const geolib = require('geolib');

/**
 * Calculate the distance in miles between two lat/lng points.
 * Uses the Haversine formula under the hood via geolib.
 */
function getDistanceMiles(lat1, lon1, lat2, lon2) {
  const distanceMeters = geolib.getDistance(
    { latitude: lat1, longitude: lon1 },
    { latitude: lat2, longitude: lon2 }
  );
  return distanceMeters / 1609.344;
}

/**
 * Given a center point and radius in miles, return a bounding box
 * that OpenSky can use to filter aircraft. This is faster than
 * fetching everything and filtering afterward.
 */
function getBoundingBox(lat, lon, radiusMiles) {
  const radiusMeters = radiusMiles * 1609.344;
  const bounds = geolib.computeDestinationPoint(
    { latitude: lat, longitude: lon },
    radiusMeters,
    0   // north
  );
  const boundsS = geolib.computeDestinationPoint(
    { latitude: lat, longitude: lon },
    radiusMeters,
    180 // south
  );
  const boundsE = geolib.computeDestinationPoint(
    { latitude: lat, longitude: lon },
    radiusMeters,
    90  // east
  );
  const boundsW = geolib.computeDestinationPoint(
    { latitude: lat, longitude: lon },
    radiusMeters,
    270 // west
  );

  return {
    lamin: boundsS.latitude,
    lamax: bounds.latitude,
    lomin: boundsW.longitude,
    lomax: boundsE.longitude,
  };
}

module.exports = { getDistanceMiles, getBoundingBox };
