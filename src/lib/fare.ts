import { haversineKm } from '@/lib/geo';
import { Place, RideProduct } from '@/lib/types';

const BASE_FARE = 180;
const PER_KM = 55;
const PER_MIN = 6;

export function estimateTrip(pickup: Place, dropoff: Place, product: RideProduct) {
  const distanceKm = Math.max(1.2, haversineKm(pickup.coordinate, dropoff.coordinate) * 1.28);
  const durationMin = Math.max(6, Math.round((distanceKm / 26) * 60));
  const fare = Math.round(
    (BASE_FARE + distanceKm * PER_KM + durationMin * PER_MIN) * product.multiplier,
  );

  return { distanceKm, durationMin, fare };
}
