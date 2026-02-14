require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  opensky: {
    clientId: process.env.OPENSKY_CLIENT_ID || null,
    clientSecret: process.env.OPENSKY_CLIENT_SECRET || null,
    tokenUrl: 'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token',
    baseUrl: 'https://opensky-network.org/api',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  search: {
    radiusMiles: parseFloat(process.env.SEARCH_RADIUS_MILES) || 2,
    pollIntervalSeconds: parseInt(process.env.POLL_INTERVAL_SECONDS) || 15,
  },
  aviationstack: {
    apiKey: process.env.AVIATIONSTACK_API_KEY || null,
    baseUrl: process.env.AVIATIONSTACK_BASE_URL || 'http://api.aviationstack.com/v1',
  },
  cache: {
    routeTtlSeconds: parseInt(process.env.ROUTE_CACHE_TTL) || 43200,
  },
};
