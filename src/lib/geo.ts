import { Coordinate } from '@/lib/types';

export const CITY_CENTER: Coordinate = {
  latitude: -1.286389,
  longitude: 36.817223,
};

export const CITY_BOUNDS = {
  minLat: -1.36,
  maxLat: -1.21,
  minLng: 36.68,
  maxLng: 36.93,
};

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

export function formatKes(amount: number) {
  return `KES ${Math.round(amount).toLocaleString('en-KE')}`;
}
