import test from 'node:test';
import assert from 'node:assert/strict';

import {
  estimateFare,
  haversineKm,
  nearestDriver,
  pointAlongRoute,
  remainingRouteKm,
  serializeTrip,
  smoothCoordinate,
  snapToRoute,
} from './logic.mjs';

const nairobi = { latitude: -1.286389, longitude: 36.817223 };
const westlands = { latitude: -1.2673, longitude: 36.811 };

test('haversine returns a city-scale distance', () => {
  const km = haversineKm(nairobi, westlands);
  assert.ok(km > 1.5 && km < 4);
});

test('fare increases with distance and product multiplier', () => {
  const go = estimateFare({ distanceKm: 5, durationMin: 14, productId: 'go' });
  const xl = estimateFare({ distanceKm: 5, durationMin: 14, productId: 'xl' });
  assert.ok(go.fare > 180);
  assert.ok(xl.fare > go.fare);
  assert.equal(go.base, 180);
  assert.equal(go.fare, Math.round((go.base + go.distanceFare + go.timeFare) * go.multiplier));
  assert.equal(xl.fare, Math.round((xl.base + xl.distanceFare + xl.timeFare) * xl.multiplier));
});

test('serialized trips omit sockets and keep driver coordinates', () => {
  const payload = serializeTrip(
    {
      id: 'trip-1',
      status: 'matched',
      riderName: 'PARI Rider',
      pickup: { id: 'p', name: 'Pickup', address: 'A', coordinate: nairobi },
      dropoff: { id: 'd', name: 'Westlands', address: 'B', coordinate: westlands },
      productId: 'go',
      productName: 'PARI Go',
      route: { coordinates: [nairobi, westlands], distanceKm: 2, durationMin: 8 },
      quote: { fare: 400 },
      riderSocket: { readyState: 1 },
    },
    { id: 'c', name: 'Amina', coordinate: westlands },
  );
  assert.equal(JSON.parse(JSON.stringify(payload)).driverCoordinate.latitude, westlands.latitude);
  assert.equal('riderSocket' in payload, false);
});

test('nearest driver ignores offline and busy drivers', () => {
  const driver = nearestDriver(nairobi, [
    { id: 'a', online: false, coordinate: nairobi },
    { id: 'b', online: true, tripId: 'trip-1', coordinate: nairobi },
    { id: 'c', online: true, coordinate: westlands },
  ]);
  assert.equal(driver.id, 'c');
});

test('smoothing and route helpers stay on the path', () => {
  const smoothed = smoothCoordinate(nairobi, westlands, 0.5);
  assert.ok(smoothed.latitude > nairobi.latitude);
  const route = [nairobi, westlands];
  const mid = pointAlongRoute(route, 0.5);
  assert.ok(mid.latitude > nairobi.latitude && mid.latitude < westlands.latitude);
  const snapped = snapToRoute({ latitude: -1.2864, longitude: 36.8173 }, route);
  assert.equal(snapped.latitude, nairobi.latitude);
  assert.ok(remainingRouteKm(nairobi, route) > 1);
});
