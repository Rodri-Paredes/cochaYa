import type {LatLngBoundsExpression} from 'leaflet';

// Área de cobertura urbana de la demo; no es un límite municipal oficial.
export const COCHABAMBA_BOUNDS: LatLngBoundsExpression = [[-17.46, -66.23], [-17.33, -66.09]];
export const COCHABAMBA_CENTER: [number, number] = [-17.3895, -66.1568];
export const isInCochabamba = (lat: number, lng: number) =>
  Number.isFinite(lat) && Number.isFinite(lng) &&
  lat >= -17.46 && lat <= -17.33 && lng >= -66.23 && lng <= -66.09;
