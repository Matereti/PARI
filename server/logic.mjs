const EARTH_KM = 6371;

export const PRODUCTS = {
  go: { id: 'go', name: 'PARI Go', multiplier: 1 },
  comfort: { id: 'comfort', name: 'PARI Comfort', multiplier: 1.28 },
  xl: { id: 'xl', name: 'PARI XL', multiplier: 1.55 },
  moto: { id: 'moto', name: 'PARI Moto', multiplier: 0.72 },
};

export function haversineKm(a, b) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function interpolate(a, b, t) {
  return {
    latitude: a.latitude + (b.latitude - a.latitude) * t,
    longitude: a.longitude + (b.longitude - a.longitude) * t,
  };
}

export function smoothCoordinate(previous, next, alpha = 0.35) {
  if (!previous) {
    return next;
  }
  return {
    latitude: previous.latitude + (next.latitude - previous.latitude) * alpha,
    longitude: previous.longitude + (next.longitude - previous.longitude) * alpha,
  };
}

export function snapToRoute(point, route) {
  if (!route?.length) {
    return point;
  }
  let best = route[0];
  let bestDistance = haversineKm(point, best);
  for (const candidate of route) {
    const distance = haversineKm(point, candidate);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return bestDistance < 0.25 ? best : point;
}

export function remainingRouteKm(point, route) {
  if (!route?.length) {
    return 0;
  }
  let nearestIndex = 0;
  let nearest = haversineKm(point, route[0]);
  for (let i = 1; i < route.length; i += 1) {
    const distance = haversineKm(point, route[i]);
    if (distance < nearest) {
      nearest = distance;
      nearestIndex = i;
    }
  }
  let total = nearest;
  for (let i = nearestIndex; i < route.length - 1; i += 1) {
    total += haversineKm(route[i], route[i + 1]);
  }
  return total;
}

export function estimateFare({ distanceKm, durationMin, productId }) {
  const product = PRODUCTS[productId] ?? PRODUCTS.go;
  const safeDistance = Math.max(1.2, distanceKm);
  const safeDuration = Math.max(6, durationMin);
  const base = 4;
  const perKm = 2;
  const perMin = 0.25;
  const distanceFare = Math.round(safeDistance * perKm * 100) / 100;
  const timeFare = Math.round(safeDuration * perMin * 100) / 100;
  const subtotal = Math.round((base + distanceFare + timeFare) * 100) / 100;
  const fare = Math.round(subtotal * product.multiplier * 100) / 100;
  return {
    base,
    distanceFare,
    timeFare,
    subtotal,
    multiplier: product.multiplier,
    fare,
    distanceKm: Number(safeDistance.toFixed(2)),
    durationMin: safeDuration,
  };
}

export function serializeTrip(trip, driver) {
  return {
    id: trip.id,
    status: trip.status,
    riderName: trip.riderName,
    pickup: trip.pickup,
    dropoff: trip.dropoff,
    productId: trip.productId,
    productName: trip.productName,
    route: trip.route,
    quote: trip.quote,
    etaMin: trip.etaMin ?? trip.route?.durationMin ?? null,
    createdAt: trip.createdAt,
    driver: driver ?? trip.botDriver ?? null,
    driverCoordinate: driver?.coordinate ?? trip.botCoordinate ?? null,
  };
}

export function nearestDriver(pickup, drivers, maxKm = 12) {
  let best = null;
  let bestDistance = maxKm;
  for (const driver of drivers) {
    if (!driver.online || driver.tripId || !driver.coordinate) {
      continue;
    }
    const distance = haversineKm(pickup, driver.coordinate);
    if (distance <= bestDistance) {
      best = driver;
      bestDistance = distance;
    }
  }
  return best;
}

export function pointAlongRoute(route, progress) {
  if (!route?.length) {
    return null;
  }
  if (route.length === 1 || progress <= 0) {
    return route[0];
  }
  if (progress >= 1) {
    return route[route.length - 1];
  }
  const segments = [];
  let total = 0;
  for (let i = 0; i < route.length - 1; i += 1) {
    const length = haversineKm(route[i], route[i + 1]);
    segments.push(length);
    total += length;
  }
  let remaining = total * progress;
  for (let i = 0; i < segments.length; i += 1) {
    if (remaining <= segments[i] || i === segments.length - 1) {
      const t = segments[i] === 0 ? 0 : remaining / segments[i];
      return interpolate(route[i], route[i + 1], Math.min(1, t));
    }
    remaining -= segments[i];
  }
  return route[route.length - 1];
}

export function fallbackRoute(from, to, steps = 24) {
  return Array.from({ length: steps + 1 }, (_, index) => interpolate(from, to, index / steps));
}
