import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { MOCK_DRIVERS } from '@/data/rides';
import { estimateTrip } from '@/lib/fare';
import { CITY_CENTER, interpolate } from '@/lib/geo';
import { createId, nowIso } from '@/lib/id';
import { ActiveTrip, Place, RideProduct, TripRecord } from '@/lib/types';

const HISTORY_KEY = 'pari.trips';

type TripContextValue = {
  history: TripRecord[];
  activeTrip: ActiveTrip | null;
  requestRide: (pickup: Place, dropoff: Place, product: RideProduct) => void;
  cancelRide: () => void;
  completeRide: (rating: number) => Promise<void>;
  addDriverTrip: (record: TripRecord) => Promise<void>;
};

const TripContext = createContext<TripContextValue | null>(null);

function nearbyDriverStart(pickup: Place) {
  return {
    latitude: pickup.coordinate.latitude + 0.008,
    longitude: pickup.coordinate.longitude - 0.006,
  };
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<TripRecord[]>([]);
  const [activeTrip, setActiveTrip] = useState<ActiveTrip | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY).then((value) => {
      if (value) {
        setHistory(JSON.parse(value) as TripRecord[]);
      }
    });
    return clearTimers;
  }, []);

  const persistHistory = useCallback(async (next: TripRecord[]) => {
    setHistory(next);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }, []);

  const requestRide = useCallback((pickup: Place, dropoff: Place, product: RideProduct) => {
    clearTimers();
    const estimate = estimateTrip(pickup, dropoff, product);
    const driver = MOCK_DRIVERS[Math.floor(Math.random() * MOCK_DRIVERS.length)];
    const start = nearbyDriverStart(pickup);

    const trip: ActiveTrip = {
      id: createId('trip'),
      status: 'searching',
      pickup,
      dropoff,
      product,
      fare: estimate.fare,
      distanceKm: estimate.distanceKm,
      durationMin: estimate.durationMin,
      driver: null,
      driverCoordinate: start,
    };
    setActiveTrip(trip);

    timers.current.push(
      setTimeout(() => {
        setActiveTrip((current) =>
          current
            ? { ...current, status: 'matched', driver, driverCoordinate: start }
            : current,
        );
      }, 1800),
    );

    timers.current.push(
      setTimeout(() => {
        setActiveTrip((current) =>
          current
            ? {
                ...current,
                status: 'arriving',
                driverCoordinate: interpolate(start, pickup.coordinate, 0.55),
              }
            : current,
        );
      }, 3600),
    );

    timers.current.push(
      setTimeout(() => {
        setActiveTrip((current) =>
          current
            ? { ...current, status: 'in_progress', driverCoordinate: pickup.coordinate }
            : current,
        );
      }, 6200),
    );

    timers.current.push(
      setTimeout(() => {
        setActiveTrip((current) =>
          current
            ? {
                ...current,
                status: 'in_progress',
                driverCoordinate: interpolate(pickup.coordinate, dropoff.coordinate, 0.5),
              }
            : current,
        );
      }, 8600),
    );

    timers.current.push(
      setTimeout(() => {
        setActiveTrip((current) =>
          current
            ? {
                ...current,
                status: 'completed',
                driverCoordinate: dropoff.coordinate,
              }
            : current,
        );
      }, 11200),
    );
  }, []);

  const cancelRide = useCallback(() => {
    clearTimers();
    setActiveTrip(null);
  }, []);

  const completeRide = useCallback(
    async (rating: number) => {
      if (!activeTrip?.driver) {
        setActiveTrip(null);
        return;
      }

      const record: TripRecord = {
        id: activeTrip.id,
        createdAt: nowIso(),
        pickup: activeTrip.pickup,
        dropoff: activeTrip.dropoff,
        product: activeTrip.product,
        fare: activeTrip.fare,
        distanceKm: activeTrip.distanceKm,
        durationMin: activeTrip.durationMin,
        driver: activeTrip.driver,
        rating,
        role: 'rider',
      };
      await persistHistory([record, ...history]);
      setActiveTrip(null);
    },
    [activeTrip, history, persistHistory],
  );

  const addDriverTrip = useCallback(
    async (record: TripRecord) => {
      await persistHistory([record, ...history]);
    },
    [history, persistHistory],
  );

  const value = useMemo(
    () => ({
      history,
      activeTrip,
      requestRide,
      cancelRide,
      completeRide,
      addDriverTrip,
    }),
    [history, activeTrip, requestRide, cancelRide, completeRide, addDriverTrip],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrips() {
  const value = useContext(TripContext);
  if (!value) {
    throw new Error('useTrips must be used within TripProvider');
  }
  return value;
}

export const FALLBACK_PICKUP: Place = {
  id: 'current',
  name: 'Current location',
  address: 'Pickup near you',
  coordinate: CITY_CENTER,
};
