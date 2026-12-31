import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RideMap } from '@/components/ride-map';
import { Card, GhostButton, PrimaryButton } from '@/components/ui';
import { Pari, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session-context';
import { useTrips } from '@/context/trip-context';
import { CITY_PLACES } from '@/data/places';
import { RIDE_PRODUCTS } from '@/data/rides';
import { estimateTrip } from '@/lib/fare';
import { CITY_CENTER, formatKes } from '@/lib/geo';
import { createId, nowIso } from '@/lib/id';
import { Place } from '@/lib/types';

type DriverPhase = 'offline' | 'online' | 'offer' | 'to_pickup' | 'on_trip';

const SAMPLE_PICKUP = CITY_PLACES[0];
const SAMPLE_DROPOFF = CITY_PLACES[1];

export default function DriverHomeScreen() {
  const { session } = useSession();
  const { addDriverTrip } = useTrips();
  const [phase, setPhase] = useState<DriverPhase>('offline');
  const [pickup] = useState<Place>(SAMPLE_PICKUP);
  const [dropoff] = useState<Place>(SAMPLE_DROPOFF);
  const product = RIDE_PRODUCTS[0];
  const estimate = estimateTrip(pickup, dropoff, product);

  useEffect(() => {
    if (phase !== 'online') {
      return;
    }
    const timer = setTimeout(() => setPhase('offer'), 2200);
    return () => clearTimeout(timer);
  }, [phase]);

  const finishTrip = async () => {
    await addDriverTrip({
      id: createId('drive'),
      createdAt: nowIso(),
      pickup,
      dropoff,
      product,
      fare: estimate.fare,
      distanceKm: estimate.distanceKm,
      durationMin: estimate.durationMin,
      driver: {
        id: 'self',
        name: session?.name ?? 'You',
        rating: 5,
        vehicle: 'Your car',
        plate: 'PARI 001',
        trips: 1,
      },
      role: 'driver',
    });
    setPhase('online');
  };

  return (
    <View style={styles.flex}>
      <RideMap
        center={CITY_CENTER}
        pickup={phase === 'offline' ? null : pickup.coordinate}
        dropoff={phase === 'on_trip' || phase === 'to_pickup' ? dropoff.coordinate : null}
      />
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <Card style={styles.sheet}>
          <Text style={styles.title}>
            {phase === 'offline' ? 'You are offline' : 'PARI Drive'}
          </Text>
          <Text style={styles.meta}>
            {phase === 'offline' && 'Go online to receive a demo request nearby.'}
            {phase === 'online' && 'Looking for riders around the city centre…'}
            {phase === 'offer' && `${pickup.name} → ${dropoff.name}`}
            {phase === 'to_pickup' && `Head to ${pickup.name}`}
            {phase === 'on_trip' && `Drop off at ${dropoff.name}`}
          </Text>

          {phase === 'offer' ? (
            <Text style={styles.fare}>
              {formatKes(estimate.fare)} · {estimate.distanceKm.toFixed(1)} km
            </Text>
          ) : null}

          {phase === 'offline' ? (
            <PrimaryButton label="Go online" onPress={() => setPhase('online')} />
          ) : null}
          {phase === 'online' ? (
            <GhostButton label="Go offline" onPress={() => setPhase('offline')} />
          ) : null}
          {phase === 'offer' ? (
            <>
              <PrimaryButton label="Accept request" onPress={() => setPhase('to_pickup')} />
              <GhostButton label="Decline" onPress={() => setPhase('online')} />
            </>
          ) : null}
          {phase === 'to_pickup' ? (
            <PrimaryButton label="Start trip" onPress={() => setPhase('on_trip')} />
          ) : null}
          {phase === 'on_trip' ? (
            <PrimaryButton label="Complete trip" onPress={finishTrip} />
          ) : null}
        </Card>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Pari.cream },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    padding: Spacing.md,
  },
  sheet: { gap: Spacing.sm },
  title: { color: Pari.ink, fontSize: 22, fontWeight: '800' },
  meta: { color: Pari.muted, lineHeight: 20 },
  fare: { color: Pari.teal, fontWeight: '800', fontSize: 18 },
});
