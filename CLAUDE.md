# Flight Tracker - Project Context

## What This Is
A commercial hardware/software product that displays real-time flight information on an LED matrix display housed in a wooden frame. Target market: people living within ~2 miles of an airport. Retail price target: $250-350.

## Architecture Decisions (Already Made)
- **No ADS-B hardware** — API-based flight data only (cost and learning reasons)
- **Backend server model** — devices never call flight APIs directly; all calls go through our server. This controls costs, enables centralized updates, and gives us a relationship with deployed devices.
- **Redis caching** — route lookups (origin/destination) are cached with a 12hr TTL to minimize API calls. OpenSky gives position data; a secondary API gives route data.
- **Node.js everywhere** — backend (Express) and Pi device code both in Node.js

## Hardware Stack (Per Unit - Production)
- Raspberry Pi Zero 2 W (~$15)
- Adafruit RGB Matrix Bonnet (~$15)
- 2x 32x32 RGB LED Matrix panels chained = 64x32 display (~$50)
- Power supply, SD card, wiring (~$16)
- Wooden frame (~$15-25)
- **Total COGS: ~$116-131**

## Development Hardware
- Raspberry Pi 4 (2GB) for development
- RGB Matrix HAT (fits Pi 4, not Zero)
- Same 2x 32x32 panels

## Software Stack
- **Backend:** Node.js + Express + Redis, hosted on Railway/Render
- **Flight position data:** OpenSky Network API (free, start here)
- **Route data (origin/destination):** Secondary API TBD (aviationstack, ADS-B Exchange, or FlightAware AeroAPI) — currently stubbed
- **Pi display:** Node.js using `rpi-led-matrix` npm package (wraps rpi-rgb-led-matrix library)
- **Device setup:** Captive portal WiFi provisioning (hostapd + dnsmasq + Express)

## Development Phases
1. **Phase 1 (current):** Backend server — COMPLETE (see below)
2. **Phase 2:** Pi display code — drive LED matrix, connect to backend
3. **Phase 3:** WiFi captive portal setup flow
4. **Phase 4:** Productization — enclosure, pricing, manufacturing

## Phase 1 Status - Backend
Core backend is scaffolded and working in `src/`:
- `server.js` — Express app, `/health` and `/flights?lat=X&lon=Y` endpoints
- `opensky.js` — OpenSky API integration with field mapping and filtering
- `distance.js` — Haversine math (via geolib) and bounding box calculation
- `routeLookup.js` — Route caching with Redis; `fetchRouteFromApi()` is **STUBBED** and needs replacing with real API
- `config.js` — All config via .env

**Next step in Phase 1:** Replace the stub in `routeLookup.js` with a real route API call.

## Key Constraints & Decisions
- Avoiding Colin Waddell's open-source flight tracker code entirely (licensing/legal clarity for commercial product, and the FlightTrackerLED.com dispute involving that codebase)
- Building everything from scratch in Node.js
- Redis failure is graceful — server runs without it, just no caching
- OpenSky returns position arrays; field indexes are documented in `opensky.js`

## Competitors
- **TheFlightWall** (theflightwall.com) — two sizes, on backorder, well reviewed
- **FlightTrackerLED.com** — based on Colin Waddell's GPL code, serious trust issues (embedded Tailscale remote access in shipped devices without disclosure)
- Various Etsy sellers

## Developer Background
- Day-to-day: Node.js and React
- Learning goals: API integration patterns, Redis caching, hardware/Pi integration, WiFi provisioning (captive portal — most unfamiliar area)