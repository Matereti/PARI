import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RideMap } from '@/components/ride-map';
import { Card, GhostButton, PrimaryButton } from '@/components/ui';
import { Pari, Spacing } from '@/constants/theme';
import { useTrips } from '@/context/trip-context';
import { formatKes } from '@/lib/geo';

const STATUS_COPY = {
  idle: 'No trip',
  searching: 'Finding a nearby PARI driver…',
  matched: 'Driver found. Heading your way.',
  arriving: 'Your driver is almost at pickup.',
  in_progress: 'On the way to your destination.',
  completed: 'You have arrived.',
} as const;

export default function TripScreen() {
  const { activeTrip, cancelRide, completeRide } = useTrips();
  const [rating, setRating] = useState(5);

  if (!activeTrip) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No active trip.</Text>
        <PrimaryButton label="Back home" onPress={() => router.replace('/(rider)/home')} />
      </View>
    );
  }

  const completed = activeTrip.status === 'completed';

  return (
    <View style={styles.screen}>
      <View style={styles.map}>
        <RideMap
          center={activeTrip.driverCoordinate}
          pickup={activeTrip.pickup.coordinate}
          dropoff={activeTrip.dropoff.coordinate}
          driver={activeTrip.driverCoordinate}
        />
      </View>
      <View style={styles.sheet}>
        <Text style={styles.status}>{STATUS_COPY[activeTrip.status]}</Text>
        <Text style={styles.route}>
          {activeTrip.pickup.name} → {activeTrip.dropoff.name}
        </Text>
        <Text style={styles.meta}>
          {activeTrip.product.name} · {formatKes(activeTrip.fare)}
        </Text>

        {activeTrip.driver ? (
          <Card style={styles.driver}>
            <Text style={styles.driverName}>{activeTrip.driver.name}</Text>
            <Text style={styles.meta}>
              {activeTrip.driver.vehicle} · {activeTrip.driver.plate}
            </Text>
            <Text style={styles.meta}>
              {activeTrip.driver.rating.toFixed(2)} · {activeTrip.driver.trips} trips
            </Text>
          </Card>
        ) : null}

        {completed ? (
          <>
            <Text style={styles.rateLabel}>How was the ride?</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((value) => (
                <Pressable key={value} onPress={() => setRating(value)}>
                  <Text style={[styles.star, value <= rating && styles.starActive]}>★</Text>
                </Pressable>
              ))}
            </View>
            <PrimaryButton
              label="Done"
              onPress={async () => {
                await completeRide(rating);
                router.replace('/(rider)/home');
              }}
            />
          </>
        ) : (
          <GhostButton
            label="Cancel ride"
            onPress={() => {
              cancelRide();
              router.replace('/(rider)/home');
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Pari.cream },
  map: { height: 280 },
  sheet: { flex: 1, padding: Spacing.lg, gap: Spacing.sm },
  status: { color: Pari.teal, fontWeight: '800', fontSize: 16 },
  route: { color: Pari.ink, fontSize: 22, fontWeight: '800' },
  meta: { color: Pari.muted },
  driver: { gap: 4, marginTop: Spacing.sm },
  driverName: { color: Pari.ink, fontWeight: '800', fontSize: 18 },
  rateLabel: { color: Pari.ink, fontWeight: '700', marginTop: Spacing.sm },
  stars: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  star: { fontSize: 32, color: Pari.line },
  starActive: { color: Pari.gold },
  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: Pari.cream,
  },
  emptyText: { color: Pari.ink, fontSize: 18, fontWeight: '700' },
});
