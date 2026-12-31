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

const suva = { latitude: -18.1415884, longitude: 178.4421662 };
const tamavua = { latitude: -18.110378, longitude: 178.4412491 };

test('haversine returns a city-scale distance', () => {
  const km = haversineKm(suva, tamavua);
  assert.ok(km > 1.5 && km < 5);
});

test('fare increases with distance and product multiplier', () => {
  const go = estimateFare({ distanceKm: 5, durationMin: 14, productId: 'go' });
  const xl = estimateFare({ distanceKm: 5, durationMin: 14, productId: 'xl' });
  assert.ok(go.fare > 4);
  assert.ok(xl.fare > go.fare);
  assert.equal(go.base, 4);
  assert.equal(go.fare, Math.round((go.base + go.distanceFare + go.timeFare) * go.multiplier * 100) / 100);
  assert.equal(xl.fare, Math.round((xl.base + xl.distanceFare + xl.timeFare) * xl.multiplier * 100) / 100);
});

test('serialized trips omit sockets and keep driver coordinates', () => {
  const payload = serializeTrip(
    {
      id: 'trip-1',
      status: 'matched',
      riderName: 'PARI Rider',
      pickup: { id: 'p', name: 'Pickup', address: 'A', coordinate: suva },
      dropoff: { id: 'd', name: 'Tamavua', address: 'B', coordinate: tamavua },
      productId: 'go',
      productName: 'PARI Go',
      route: { coordinates: [suva, tamavua], distanceKm: 3, durationMin: 8 },
      quote: { fare: 12 },
      riderSocket: { readyState: 1 },
    },
    { id: 'c', name: 'Amina', coordinate: tamavua },
  );
  assert.equal(JSON.parse(JSON.stringify(payload)).driverCoordinate.latitude, tamavua.latitude);
  assert.equal('riderSocket' in payload, false);
});

test('nearest driver ignores offline and busy drivers', () => {
  const driver = nearestDriver(suva, [
    { id: 'a', online: false, coordinate: suva },
    { id: 'b', online: true, tripId: 'trip-1', coordinate: suva },
    { id: 'c', online: true, coordinate: tamavua },
  ]);
  assert.equal(driver.id, 'c');
});

test('smoothing and route helpers stay on the path', () => {
  const smoothed = smoothCoordinate(suva, tamavua, 0.5);
  assert.ok(smoothed.latitude > suva.latitude);
  const route = [suva, tamavua];
  const mid = pointAlongRoute(route, 0.5);
  assert.ok(mid.latitude > suva.latitude && mid.latitude < tamavua.latitude);
  const snapped = snapToRoute({ latitude: -18.1416, longitude: 178.4422 }, route);
  assert.equal(snapped.latitude, suva.latitude);
  assert.ok(remainingRouteKm(suva, route) > 1);
});
