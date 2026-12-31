import { getApiBase } from '@/lib/config';
import { Coordinate, Place } from '@/lib/types';

export type RouteResult = {
  distanceKm: number;
  durationMin: number;
  coordinates: Coordinate[];
};

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${getApiBase()}${path}`);
  if (!response.ok) {
    throw new Error(`PARI API ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function pingServer() {
  const data = await getJson<{ ok: boolean }>('/health');
  return data.ok;
}

export async function searchRemotePlaces(query: string) {
  const data = await getJson<{ places: Place[] }>(`/search?q=${encodeURIComponent(query)}`);
  return data.places;
}

export async function fetchRoute(from: Coordinate, to: Coordinate) {
  return getJson<RouteResult>(
    `/route?fromLat=${from.latitude}&fromLng=${from.longitude}&toLat=${to.latitude}&toLng=${to.longitude}`,
  );
}
