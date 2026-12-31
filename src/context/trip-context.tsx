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
import { getWsBase } from '@/lib/config';
import { CITY_CENTER, interpolate } from '@/lib/geo';
import { createId, nowIso } from '@/lib/id';
import { ActiveTrip, Coordinate, Place, RideProduct, Session, TripRecord } from '@/lib/types';

const HISTORY_KEY = 'pari.trips';

type Offer = {
  id: string;
  pickup: Place;
  dropoff: Place;
  productName: string;
  quote: { fare: number; distanceKm: number };
};

type TripContextValue = {
  connected: boolean;
  nearby: Coordinate[];
  history: TripRecord[];
  activeTrip: ActiveTrip | null;
  offer: Offer | null;
  connect: (session: Session) => void;
  setDriverOnline: (online: boolean, coordinate?: Coordinate) => void;
  sendDriverLocation: (coordinate: Coordinate) => void;
  requestRide: (pickup: Place, dropoff: Place, product: RideProduct, name: string) => void;
  cancelRide: () => void;
  acceptOffer: () => void;
  declineOffer: () => void;
  setDriverTripStatus: (status: 'arrived' | 'in_progress' | 'completed') => void;
  completeRide: (rating: number, paymentMethod?: string) => Promise<void>;
  addDriverTrip: (record: TripRecord) => Promise<void>;
};

const TripContext = createContext<TripContextValue | null>(null);

function nearbyDriverStart(pickup: Place) {
  return {
    latitude: pickup.coordinate.latitude + 0.008,
    longitude: pickup.coordinate.longitude - 0.006,
  };
}

function mapServerTrip(trip: any, product: RideProduct): ActiveTrip {
  return {
    id: trip.id,
    status: trip.status,
    pickup: trip.pickup,
    dropoff: trip.dropoff,
    product,
    fare: trip.quote?.fare ?? 0,
    distanceKm: trip.quote?.distanceKm ?? trip.route?.distanceKm ?? 0,
    durationMin: trip.quote?.durationMin ?? trip.route?.durationMin ?? 0,
    driver: trip.driver,
    driverCoordinate: trip.driverCoordinate ?? trip.pickup.coordinate,
    route: trip.route?.coordinates,
    etaMin: trip.etaMin,
    quote: trip.quote,
  };
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<TripRecord[]>([]);
  const [activeTrip, setActiveTrip] = useState<ActiveTrip | null>(null);
  const [connected, setConnected] = useState(false);
  const [nearby, setNearby] = useState<Coordinate[]>([]);
  const [offer, setOffer] = useState<Offer | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const productRef = useRef<RideProduct | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const connectRef = useRef<(session: Session) => void>(() => {});

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const persistHistory = useCallback(async (next: TripRecord[]) => {
    setHistory(next);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY).then((value) => {
      if (value) {
        setHistory(JSON.parse(value) as TripRecord[]);
      }
    });
    return () => {
      clearTimers();
      socketRef.current?.close();
    };
  }, []);

  const connect = useCallback((session: Session) => {
    sessionRef.current = session;
    if (socketRef.current && socketRef.current.readyState <= 1) {
      return;
    }

    try {
      const socket = new WebSocket(getWsBase());
      socketRef.current = socket;
      socket.onopen = () => {
        setConnected(true);
        socket.send(
          JSON.stringify({
            type: 'hello',
            role: session.role,
            name: session.name,
            userId: `${session.role}-${session.phone}`,
          }),
        );
      };
      socket.onmessage = (event) => {
        const message = JSON.parse(String(event.data));
        if (message.type === 'nearby') {
          setNearby(message.drivers ?? []);
        }
        if (message.type === 'offer') {
          setOffer({
            id: message.trip.id,
            pickup: message.trip.pickup,
            dropoff: message.trip.dropoff,
            productName: message.trip.productName,
            quote: message.trip.quote,
          });
        }
        if (message.type === 'trip') {
          if (message.trip.status === 'cancelled') {
            setActiveTrip(null);
            setOffer(null);
            return;
          }
          if (session.role === 'driver' && message.trip.status === 'completed') {
            setActiveTrip(null);
            setOffer(null);
            return;
          }
          const product =
            productRef.current ??
            ({
              id: message.trip.productId,
              name: message.trip.productName,
              blurb: '',
              seats: 4,
              etaMinutes: 4,
              multiplier: message.trip.quote?.multiplier ?? 1,
            } as RideProduct);
          setActiveTrip(mapServerTrip(message.trip, product));
        }
      };
      socket.onclose = () => {
        setConnected(false);
        socketRef.current = null;
        if (reconnectTimer.current) {
          clearTimeout(reconnectTimer.current);
        }
        reconnectTimer.current = setTimeout(() => {
          if (sessionRef.current) {
            connectRef.current(sessionRef.current);
          }
        }, 2000);
      };
    } catch {
      setConnected(false);
    }
  }, []);

  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  const send = (payload: object) => {
    if (socketRef.current?.readyState === 1) {
      socketRef.current.send(JSON.stringify(payload));
      return true;
    }
    return false;
  };

  const startLocalTrip = useCallback((pickup: Place, dropoff: Place, product: RideProduct) => {
    clearTimers();
    const estimate = estimateTrip(pickup, dropoff, product);
    const driver = MOCK_DRIVERS[Math.floor(Math.random() * MOCK_DRIVERS.length)];
    const start = nearbyDriverStart(pickup);
    setActiveTrip({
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
      quote: estimate,
    });
    timers.current.push(
      setTimeout(() => {
        setActiveTrip((current) =>
          current ? { ...current, status: 'matched', driver, driverCoordinate: start } : current,
        );
      }, 1600),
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
      }, 5200),
    );
    timers.current.push(
      setTimeout(() => {
        setActiveTrip((current) =>
          current
            ? { ...current, status: 'completed', driverCoordinate: dropoff.coordinate }
            : current,
        );
      }, 9800),
    );
  }, []);

  const requestRide = useCallback(
    (pickup: Place, dropoff: Place, product: RideProduct, name: string) => {
      productRef.current = product;
      const sent = send({
        type: 'rider:request',
        name,
        pickup,
        dropoff,
        productId: product.id,
      });
      if (!sent) {
        startLocalTrip(pickup, dropoff, product);
      } else {
        const estimate = estimateTrip(pickup, dropoff, product);
        setActiveTrip({
          id: 'pending',
          status: 'searching',
          pickup,
          dropoff,
          product,
          fare: estimate.fare,
          distanceKm: estimate.distanceKm,
          durationMin: estimate.durationMin,
          driver: null,
          driverCoordinate: pickup.coordinate,
          quote: estimate,
        });
      }
    },
    [startLocalTrip],
  );

  const cancelRide = useCallback(() => {
    clearTimers();
    send({ type: 'rider:cancel' });
    setActiveTrip(null);
  }, []);

  const completeRide = useCallback(
    async (rating: number, paymentMethod = 'cash') => {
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
        paymentMethod,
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

  const value = useMemo<TripContextValue>(
    () => ({
      connected,
      nearby,
      history,
      activeTrip,
      offer,
      connect,
      setDriverOnline: (online, coordinate) => {
        send({ type: online ? 'driver:online' : 'driver:offline' });
        if (online && coordinate) {
          send({ type: 'driver:location', coordinate });
        }
      },
      sendDriverLocation: (coordinate) => send({ type: 'driver:location', coordinate }),
      requestRide,
      cancelRide,
      acceptOffer: () => {
        if (offer) {
          send({ type: 'driver:accept', tripId: offer.id });
          setOffer(null);
        }
      },
      declineOffer: () => setOffer(null),
      setDriverTripStatus: (status) => send({ type: 'driver:status', status }),
      completeRide,
      addDriverTrip,
    }),
    [connected, nearby, history, activeTrip, offer, connect, requestRide, cancelRide, completeRide, addDriverTrip],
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
