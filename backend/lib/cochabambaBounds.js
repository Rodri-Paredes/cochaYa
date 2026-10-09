// Área de cobertura urbana de la demo. No representa un límite municipal oficial.
const SOUTH = -17.46;
const NORTH = -17.33;
const WEST = -66.23;
const EAST = -66.09;

const isInCochabamba = (latitude, longitude) =>
  typeof latitude === 'number' && typeof longitude === 'number' &&
  Number.isFinite(latitude) && Number.isFinite(longitude) &&
  latitude >= SOUTH && latitude <= NORTH &&
  longitude >= WEST && longitude <= EAST;

module.exports = {SOUTH, NORTH, WEST, EAST, isInCochabamba};
