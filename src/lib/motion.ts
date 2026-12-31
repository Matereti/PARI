import { useEffect, useRef, useState } from 'react';

import { Coordinate } from '@/lib/types';
import { haversineKm, interpolate } from '@/lib/geo';

export function smoothCoordinate(previous: Coordinate | null, next: Coordinate, alpha = 0.35) {
  if (!previous) {
    return next;
  }
  return {
    latitude: previous.latitude + (next.latitude - previous.latitude) * alpha,
    longitude: previous.longitude + (next.longitude - previous.longitude) * alpha,
  };
}

export function snapToRoute(point: Coordinate, route: Coordinate[]) {
  if (!route.length) {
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

export function useEasedCoordinate(target: Coordinate | null | undefined, duration = 700) {
  const [value, setValue] = useState<Coordinate | null>(target ?? null);
  const frame = useRef<number | null>(null);
  const current = useRef<Coordinate | null>(target ?? null);

  useEffect(() => {
    if (!target) {
      frame.current = requestAnimationFrame(() => {
        current.current = null;
        setValue(null);
      });
      return () => {
        if (frame.current) {
          cancelAnimationFrame(frame.current);
        }
      };
    }
    const from = current.current ?? target;
    const started = Date.now();

    const tick = () => {
      const t = Math.min(1, (Date.now() - started) / duration);
      const next = interpolate(from, target, t);
      current.current = next;
      setValue(next);
      if (t < 1) {
        frame.current = requestAnimationFrame(tick);
      }
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) {
        cancelAnimationFrame(frame.current);
      }
    };
    // Coordinates are compared by value so marker animation does not restart on identical points.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, target?.latitude, target?.longitude]);

  return value;
}
