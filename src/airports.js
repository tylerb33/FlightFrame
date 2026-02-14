/**
 * Static IATA code → city name lookup for major airports.
 * Avoids extra API calls just to resolve city names.
 */
const IATA_TO_CITY = {
  // US - Major hubs
  ATL: 'Atlanta',
  BOS: 'Boston',
  BWI: 'Baltimore',
  CLT: 'Charlotte',
  DCA: 'Washington',
  DEN: 'Denver',
  DFW: 'Dallas-Fort Worth',
  DTW: 'Detroit',
  EWR: 'Newark',
  FLL: 'Fort Lauderdale',
  HNL: 'Honolulu',
  IAD: 'Washington',
  IAH: 'Houston',
  JFK: 'New York',
  LAS: 'Las Vegas',
  LAX: 'Los Angeles',
  LGA: 'New York',
  MCI: 'Kansas City',
  MCO: 'Orlando',
  MDW: 'Chicago',
  MIA: 'Miami',
  MKE: 'Milwaukee',
  MSP: 'Minneapolis',
  MSY: 'New Orleans',
  OAK: 'Oakland',
  ORD: 'Chicago',
  PBI: 'West Palm Beach',
  PDX: 'Portland',
  PHL: 'Philadelphia',
  PHX: 'Phoenix',
  PIT: 'Pittsburgh',
  RDU: 'Raleigh-Durham',
  SAN: 'San Diego',
  SAT: 'San Antonio',
  SEA: 'Seattle',
  SFO: 'San Francisco',
  SJC: 'San Jose',
  SLC: 'Salt Lake City',
  SMF: 'Sacramento',
  SNA: 'Santa Ana',
  STL: 'St. Louis',
  TPA: 'Tampa',

  // US - Secondary
  ABQ: 'Albuquerque',
  AUS: 'Austin',
  BDL: 'Hartford',
  BNA: 'Nashville',
  BUF: 'Buffalo',
  CLE: 'Cleveland',
  CMH: 'Columbus',
  CVG: 'Cincinnati',
  DAL: 'Dallas',
  HOU: 'Houston',
  IND: 'Indianapolis',
  JAX: 'Jacksonville',
  MEM: 'Memphis',
  OKC: 'Oklahoma City',
  OMA: 'Omaha',
  ONT: 'Ontario',
  ORF: 'Norfolk',
  RIC: 'Richmond',
  RSW: 'Fort Myers',
  SDF: 'Louisville',
  TUL: 'Tulsa',

  // Canada
  YEG: 'Edmonton',
  YOW: 'Ottawa',
  YUL: 'Montreal',
  YVR: 'Vancouver',
  YYC: 'Calgary',
  YYZ: 'Toronto',

  // International - Major
  AMS: 'Amsterdam',
  BCN: 'Barcelona',
  BKK: 'Bangkok',
  CDG: 'Paris',
  CUN: 'Cancun',
  DEL: 'New Delhi',
  DOH: 'Doha',
  DUB: 'Dublin',
  DXB: 'Dubai',
  FCO: 'Rome',
  FRA: 'Frankfurt',
  GRU: 'São Paulo',
  HKG: 'Hong Kong',
  ICN: 'Seoul',
  IST: 'Istanbul',
  LHR: 'London',
  LGW: 'London',
  MAD: 'Madrid',
  MEX: 'Mexico City',
  MUC: 'Munich',
  NRT: 'Tokyo',
  HND: 'Tokyo',
  PEK: 'Beijing',
  PVG: 'Shanghai',
  SIN: 'Singapore',
  SJO: 'San Jose',
  SYD: 'Sydney',
  ZRH: 'Zurich',
};

/**
 * Get the city name for an IATA airport code.
 * @param {string} code - IATA airport code (e.g. 'ORD')
 * @returns {string|null} City name or null if not found
 */
function getCityByIata(code) {
  if (!code) return null;
  return IATA_TO_CITY[code.toUpperCase()] || null;
}

module.exports = { getCityByIata };
