import { haversineKm } from '@/lib/geo';
import { Place, RideProduct } from '@/lib/types';

const BASE_FARE = 180;
const PER_KM = 55;
const PER_MIN = 6;

export type FareQuote = {
  base: number;
  distanceFare: number;
  timeFare: number;
  subtotal: number;
  multiplier: number;
  fare: number;
  distanceKm: number;
  durationMin: number;
};

export function quoteFare(distanceKm: number, durationMin: number, product: RideProduct): FareQuote {
  const safeDistance = Math.max(1.2, distanceKm);
  const safeDuration = Math.max(6, durationMin);
  const distanceFare = Math.round(safeDistance * PER_KM);
  const timeFare = Math.round(safeDuration * PER_MIN);
  const subtotal = BASE_FARE + distanceFare + timeFare;
  return {
    base: BASE_FARE,
    distanceFare,
    timeFare,
    subtotal,
    multiplier: product.multiplier,
    fare: Math.round(subtotal * product.multiplier),
    distanceKm: Number(safeDistance.toFixed(2)),
    durationMin: safeDuration,
  };
}

export function estimateTrip(pickup: Place, dropoff: Place, product: RideProduct) {
  const distanceKm = Math.max(1.2, haversineKm(pickup.coordinate, dropoff.coordinate) * 1.28);
  const durationMin = Math.max(6, Math.round((distanceKm / 26) * 60));
  return quoteFare(distanceKm, durationMin, product);
}
