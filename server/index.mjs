import http from 'node:http';
import { WebSocketServer } from 'ws';

import {
  estimateFare,
  fallbackRoute,
  haversineKm,
  nearestDriver,
  pointAlongRoute,
  PRODUCTS,
  remainingRouteKm,
  serializeTrip,
  smoothCoordinate,
  snapToRoute,
} from './logic.mjs';

const PORT = Number(process.env.PARI_PORT || 8787);
const MATCH_WAIT_MS = 8000;

const drivers = new Map();
const trips = new Map();
const sockets = new Map();

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

function send(socket, payload) {
  if (socket?.readyState === 1) {
    socket.send(JSON.stringify(payload));
  }
}

function publicDriver(driver) {
  return {
    id: driver.id,
    name: driver.name,
    rating: driver.rating,
    vehicle: driver.vehicle,
    plate: driver.plate,
    trips: driver.trips,
    coordinate: driver.coordinate,
    online: driver.online,
  };
}

function publicTrip(trip) {
  const driver = trip.driverId ? drivers.get(trip.driverId) : null;
  return serializeTrip(trip, driver ? publicDriver(driver) : null);
}

async function fetchJson(url, headers = {}) {
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

async function buildRoute(from, to) {
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${from.longitude},${from.latitude};${to.longitude},${to.latitude}` +
      `?overview=full&geometries=geojson`;
    const data = await fetchJson(url, { 'User-Agent': 'PARI-rides/1.0' });
    const route = data.routes?.[0];
    if (!route) {
      throw new Error('No route');
    }
    return {
      distanceKm: route.distance / 1000,
      durationMin: Math.max(4, Math.round(route.duration / 60)),
      coordinates: route.geometry.coordinates.map(([longitude, latitude]) => ({
        latitude,
        longitude,
      })),
    };
  } catch {
    const distanceKm = Math.max(1.2, haversineKm(from, to) * 1.28);
    return {
      distanceKm,
      durationMin: Math.max(6, Math.round((distanceKm / 26) * 60)),
      coordinates: fallbackRoute(from, to),
    };
  }
}

async function searchPlaces(query) {
  const url =
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=ke&q=` +
    encodeURIComponent(query);
  const results = await fetchJson(url, { 'User-Agent': 'PARI-rides/1.0' });
  return results.map((item) => ({
    id: String(item.place_id),
    name: item.name || item.display_name.split(',')[0],
    address: item.display_name,
    coordinate: {
      latitude: Number(item.lat),
      longitude: Number(item.lon),
    },
  }));
}

function broadcastNearby() {
  const nearby = [...drivers.values()]
    .filter((driver) => driver.online && driver.coordinate)
    .map((driver) => driver.coordinate);
  for (const socket of sockets.keys()) {
    send(socket, { type: 'nearby', drivers: nearby });
  }
}

function emitTrip(trip) {
  const payload = { type: 'trip', trip: publicTrip(trip) };
  if (trip.riderSocket) {
    send(trip.riderSocket, payload);
  }
  const driver = trip.driverId ? drivers.get(trip.driverId) : null;
  if (driver?.socket) {
    send(driver.socket, payload);
  }
}

function assignBot(trip) {
  if (trip.status !== 'searching') {
    return;
  }
  const start = {
    latitude: trip.pickup.coordinate.latitude + 0.01,
    longitude: trip.pickup.coordinate.longitude - 0.008,
  };
  trip.bot = true;
  trip.status = 'matched';
  trip.botDriver = {
    id: 'bot-amina',
    name: 'Amina K.',
    rating: 4.92,
    vehicle: 'Silver hatchback',
    plate: 'KDA 214P',
    trips: 1840,
  };
  trip.botCoordinate = start;
  trip.botProgress = 0;
  trip.approachRoute = fallbackRoute(start, trip.pickup.coordinate, 16);
  emitTrip(trip);
}

function tickBots() {
  for (const trip of trips.values()) {
    if (!trip.bot || ['completed', 'cancelled'].includes(trip.status)) {
      continue;
    }
    if (trip.status === 'matched' || trip.status === 'arriving') {
      trip.botProgress = Math.min(1, trip.botProgress + 0.08);
      trip.botCoordinate = pointAlongRoute(trip.approachRoute, trip.botProgress);
      trip.status = trip.botProgress > 0.7 ? 'arriving' : 'matched';
      trip.etaMin = Math.max(1, Math.round(remainingRouteKm(trip.botCoordinate, trip.approachRoute) / 0.4));
      if (trip.botProgress >= 1) {
        trip.status = 'arrived';
        trip.botCoordinate = trip.pickup.coordinate;
        trip.etaMin = 1;
        setTimeout(() => {
          if (trip.status === 'arrived') {
            trip.status = 'in_progress';
            trip.botProgress = 0;
            emitTrip(trip);
          }
        }, 1500);
      }
    } else if (trip.status === 'in_progress') {
      trip.botProgress = Math.min(1, trip.botProgress + 0.05);
      trip.botCoordinate = pointAlongRoute(trip.route.coordinates, trip.botProgress);
      trip.etaMin = Math.max(
        1,
        Math.round(remainingRouteKm(trip.botCoordinate, trip.route.coordinates) / 0.4),
      );
      if (trip.botProgress >= 1) {
        trip.status = 'completed';
        trip.botCoordinate = trip.dropoff.coordinate;
      }
    }
    emitTrip(trip);
  }
}

async function createTrip(socket, message) {
  const productId = PRODUCTS[message.productId] ? message.productId : 'go';
  const route = await buildRoute(message.pickup.coordinate, message.dropoff.coordinate);
  const quote = estimateFare({
    distanceKm: route.distanceKm,
    durationMin: route.durationMin,
    productId,
  });
  const trip = {
    id: `trip-${Date.now()}`,
    status: 'searching',
    riderName: message.name,
    pickup: message.pickup,
    dropoff: message.dropoff,
    productId,
    productName: PRODUCTS[productId].name,
    route,
    quote,
    riderSocket: socket,
    driverId: null,
    createdAt: new Date().toISOString(),
  };
  trips.set(trip.id, trip);
  socket.tripId = trip.id;

  const match = nearestDriver(message.pickup.coordinate, [...drivers.values()]);
  if (match) {
    trip.offeredDriverId = match.id;
    send(match.socket, { type: 'offer', trip: publicTrip(trip) });
  }
  emitTrip(trip);
  setTimeout(() => assignBot(trip), MATCH_WAIT_MS);
  return trip;
}

function handleMessage(socket, raw) {
  let message;
  try {
    message = JSON.parse(String(raw));
  } catch {
    send(socket, { type: 'error', message: 'Invalid JSON' });
    return;
  }

  if (message.type === 'hello') {
    socket.role = message.role;
    socket.name = message.name;
    socket.userId = message.userId || `${message.role}-${Date.now()}`;
    if (message.role === 'driver') {
      drivers.set(socket.userId, {
        id: socket.userId,
        name: message.name || 'PARI Driver',
        rating: 4.9,
        vehicle: 'PARI partner car',
        plate: 'PARI 118',
        trips: 120,
        online: false,
        coordinate: message.coordinate ?? null,
        socket,
        tripId: null,
        smoothed: message.coordinate ?? null,
      });
    }
    send(socket, { type: 'ready', userId: socket.userId });
    broadcastNearby();
    return;
  }

  if (message.type === 'driver:online') {
    const driver = drivers.get(socket.userId);
    if (driver) {
      driver.online = true;
      broadcastNearby();
    }
    return;
  }

  if (message.type === 'driver:offline') {
    const driver = drivers.get(socket.userId);
    if (driver) {
      driver.online = false;
      broadcastNearby();
    }
    return;
  }

  if (message.type === 'driver:location') {
    const driver = drivers.get(socket.userId);
    if (!driver) {
      return;
    }
    driver.smoothed = smoothCoordinate(driver.smoothed, message.coordinate);
    const trip = driver.tripId ? trips.get(driver.tripId) : null;
    driver.coordinate = trip?.route
      ? snapToRoute(driver.smoothed, trip.status === 'in_progress' ? trip.route.coordinates : trip.approachRoute || trip.route.coordinates)
      : driver.smoothed;
    broadcastNearby();
    if (trip) {
      trip.etaMin = Math.max(1, Math.round(remainingRouteKm(driver.coordinate, trip.route.coordinates) / 0.4));
      emitTrip(trip);
    }
    return;
  }

  if (message.type === 'rider:request') {
    createTrip(socket, message).catch((error) => {
      send(socket, { type: 'error', message: error.message });
    });
    return;
  }

  if (message.type === 'rider:cancel') {
    const trip = trips.get(socket.tripId);
    if (trip && !['completed', 'cancelled'].includes(trip.status)) {
      trip.status = 'cancelled';
      emitTrip(trip);
    }
    return;
  }

  if (message.type === 'driver:accept') {
    const trip = trips.get(message.tripId);
    const driver = drivers.get(socket.userId);
    if (!trip || !driver || trip.status !== 'searching') {
      return;
    }
    trip.driverId = driver.id;
    trip.status = 'matched';
    trip.bot = false;
    driver.tripId = trip.id;
    driver.online = true;
    trip.approachRoute = fallbackRoute(driver.coordinate || trip.pickup.coordinate, trip.pickup.coordinate);
    emitTrip(trip);
    return;
  }

  if (message.type === 'driver:status') {
    const driver = drivers.get(socket.userId);
    const trip = driver?.tripId ? trips.get(driver.tripId) : null;
    if (!trip) {
      return;
    }
    if (['arrived', 'in_progress', 'completed'].includes(message.status)) {
      trip.status = message.status;
      if (message.status === 'completed') {
        driver.tripId = null;
      }
      emitTrip(trip);
    }
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    json(res, 204, {});
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host}`);
  try {
    if (url.pathname === '/health') {
      json(res, 200, { ok: true, drivers: drivers.size, trips: trips.size });
      return;
    }
    if (url.pathname === '/search') {
      const q = url.searchParams.get('q')?.trim();
      if (!q) {
        json(res, 400, { error: 'q is required' });
        return;
      }
      json(res, 200, { places: await searchPlaces(q) });
      return;
    }
    if (url.pathname === '/route') {
      const from = {
        latitude: Number(url.searchParams.get('fromLat')),
        longitude: Number(url.searchParams.get('fromLng')),
      };
      const to = {
        latitude: Number(url.searchParams.get('toLat')),
        longitude: Number(url.searchParams.get('toLng')),
      };
      json(res, 200, await buildRoute(from, to));
      return;
    }
    json(res, 404, { error: 'Not found' });
  } catch (error) {
    json(res, 500, { error: error.message });
  }
});

const wss = new WebSocketServer({ server });
wss.on('connection', (socket) => {
  sockets.set(socket, true);
  socket.on('message', (raw) => handleMessage(socket, raw));
  socket.on('close', () => {
    sockets.delete(socket);
    const driver = socket.userId ? drivers.get(socket.userId) : null;
    if (driver) {
      driver.online = false;
      driver.socket = null;
    }
    broadcastNearby();
  });
});

setInterval(tickBots, 1000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`PARI server listening on http://0.0.0.0:${PORT}`);
});
