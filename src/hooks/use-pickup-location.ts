import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { currentPlace } from '@/data/places';
import { CITY_CENTER, serviceCoordinate } from '@/lib/geo';
import { Coordinate, Place } from '@/lib/types';

export function usePickupLocation() {
  const [coordinate, setCoordinate] = useState<Coordinate>(CITY_CENTER);
  const [pickup, setPickup] = useState<Place>(currentPlace(CITY_CENTER));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') {
          return;
        }
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!mounted) {
          return;
        }
        const next = serviceCoordinate({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setCoordinate(next);
        setPickup(currentPlace(next));
      } catch {
        // Keep the city fallback if location is unavailable in Expo Go.
      } finally {
        if (mounted) {
          setReady(true);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return { coordinate, pickup, ready, setPickup };
}
