import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';

import { CITY_CENTER, serviceCoordinate } from '@/lib/geo';
import { smoothCoordinate, snapToRoute } from '@/lib/motion';
import { Coordinate } from '@/lib/types';

export function useLiveLocation(enabled: boolean, route: Coordinate[] = []) {
  const [coordinate, setCoordinate] = useState<Coordinate>(CITY_CENTER);
  const smoothed = useRef<Coordinate | null>(null);
  const routeRef = useRef(route);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted' || cancelled) {
        return;
      }
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      if (!cancelled) {
        const next = serviceCoordinate({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        });
        smoothed.current = next;
        setCoordinate(snapToRoute(next, routeRef.current));
      }
      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 8,
          timeInterval: 2500,
        },
        (position) => {
          const next = serviceCoordinate({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          smoothed.current = smoothCoordinate(smoothed.current, next);
          setCoordinate(snapToRoute(smoothed.current, routeRef.current));
        },
      );
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [enabled]);

  return coordinate;
}
