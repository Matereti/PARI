import { Coordinate } from '@/lib/types';

export const CITY_CENTER: Coordinate = {
  latitude: -18.1415884,
  longitude: 178.4421662,
};

export const CITY_BOUNDS = {
  minLat: -18.2,
  maxLat: -18.02,
  minLng: 178.38,
  maxLng: 178.58,
};

const FIJI_BOUNDS = {
  minLat: -21.1,
  maxLat: -12.0,
  minLng: 176.5,
  maxLng: 180,
  wrapMinLng: -180,
  wrapMaxLng: -178.4,
};

export function isInFiji(coordinate: Coordinate) {
  const inLatitude = coordinate.latitude >= FIJI_BOUNDS.minLat && coordinate.latitude <= FIJI_BOUNDS.maxLat;
  const inMainLongitude =
    coordinate.longitude >= FIJI_BOUNDS.minLng && coordinate.longitude <= FIJI_BOUNDS.maxLng;
  const inWrappedLongitude =
    coordinate.longitude >= FIJI_BOUNDS.wrapMinLng && coordinate.longitude <= FIJI_BOUNDS.wrapMaxLng;
  return inLatitude && (inMainLongitude || inWrappedLongitude);
}

export function serviceCoordinate(coordinate: Coordinate) {
  return isInFiji(coordinate) ? coordinate : CITY_CENTER;
}

export function haversineKm(a: Coordinate, b: Coordinate) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthKm = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earthKm * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function interpolate(a: Coordinate, b: Coordinate, t: number): Coordinate {
  return {
    latitude: a.latitude + (b.latitude - a.latitude) * t,
    longitude: a.longitude + (b.longitude - a.longitude) * t,
  };
}

export function projectToMap(coordinate: Coordinate, width: number, height: number) {
  const x =
    ((coordinate.longitude - CITY_BOUNDS.minLng) /
      (CITY_BOUNDS.maxLng - CITY_BOUNDS.minLng)) *
    width;
  const y =
    ((CITY_BOUNDS.maxLat - coordinate.latitude) /
      (CITY_BOUNDS.maxLat - CITY_BOUNDS.minLat)) *
    height;
  return { x, y };
}

export function formatFare(amount: number) {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? `FJ$${rounded}` : `FJ$${rounded.toFixed(2)}`;
}
