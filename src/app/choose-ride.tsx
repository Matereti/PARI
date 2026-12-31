import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RideMap } from '@/components/ride-map';
import { Card, PrimaryButton } from '@/components/ui';
import { Pari, Radius, Spacing } from '@/constants/theme';
import { useBooking } from '@/context/booking-context';
import { useSession } from '@/context/session-context';
import { useTrips } from '@/context/trip-context';
import { RIDE_PRODUCTS } from '@/data/rides';
import { fetchRoute } from '@/lib/api';
import { estimateTrip, quoteFare } from '@/lib/fare';
import { formatFare } from '@/lib/geo';
import { Coordinate } from '@/lib/types';

export default function ChooseRideScreen() {
  const { session } = useSession();
  const { pickup, dropoff, product, setProduct } = useBooking();
  const { requestRide } = useTrips();
  const [route, setRoute] = useState<Coordinate[]>([]);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [durationMin, setDurationMin] = useState<number | null>(null);

  useEffect(() => {
    if (!dropoff) {
      return;
    }
    fetchRoute(pickup.coordinate, dropoff.coordinate)
      .then((result) => {
        setRoute(result.coordinates);
        setDistanceKm(result.distanceKm);
        setDurationMin(result.durationMin);
      })
      .catch(() => {
        const fallback = estimateTrip(pickup, dropoff, product);
        setDistanceKm(fallback.distanceKm);
        setDurationMin(fallback.durationMin);
      });
  }, [pickup, dropoff, product]);

  if (!dropoff) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Choose a destination first.</Text>
        <PrimaryButton label="Search places" onPress={() => router.replace('/search')} />
      </View>
    );
  }

  const selected =
    distanceKm && durationMin
      ? quoteFare(distanceKm, durationMin, product)
      : estimateTrip(pickup, dropoff, product);

  return (
    <View style={styles.screen}>
      <View style={styles.map}>
        <RideMap
          center={pickup.coordinate}
          pickup={pickup.coordinate}
          dropoff={dropoff.coordinate}
          route={route}
        />
      </View>
      <View style={styles.sheet}>
        <Text style={styles.route}>
          {pickup.name} → {dropoff.name}
        </Text>
        <Text style={styles.meta}>
          {selected.distanceKm.toFixed(1)} km · about {selected.durationMin} min
        </Text>
        <Card style={styles.breakdown}>
          <Text style={styles.line}>Base fare · {formatFare(selected.base)}</Text>
          <Text style={styles.line}>Distance · {formatFare(selected.distanceFare)}</Text>
          <Text style={styles.line}>Time · {formatFare(selected.timeFare)}</Text>
          {selected.multiplier !== 1 ? (
            <Text style={styles.line}>
              {product.name} · ×{selected.multiplier.toFixed(2)}
            </Text>
          ) : null}
          <Text style={styles.total}>Total · {formatFare(selected.fare)}</Text>
        </Card>
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {RIDE_PRODUCTS.map((item) => {
            const estimate =
              distanceKm && durationMin
                ? quoteFare(distanceKm, durationMin, item)
                : estimateTrip(pickup, dropoff, item);
            const active = item.id === product.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setProduct(item)}
                style={[styles.option, active && styles.optionActive]}>
                <View style={styles.optionCopy}>
                  <Text style={styles.optionName}>{item.name}</Text>
                  <Text style={styles.optionBlurb}>
                    {item.blurb} · {item.seats} seats
                  </Text>
                </View>
                <Text style={styles.price}>{formatFare(estimate.fare)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <PrimaryButton
          label={`Confirm ${product.name}`}
          onPress={() => {
            requestRide(pickup, dropoff, product, session?.name ?? 'Rider');
            router.replace('/trip');
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Pari.cream },
  map: { height: 260 },
  sheet: { flex: 1, padding: Spacing.lg, gap: Spacing.sm },
  route: { color: Pari.ink, fontSize: 20, fontWeight: '800' },
  meta: { color: Pari.muted },
  breakdown: { gap: 4 },
  line: { color: Pari.ink },
  total: { color: Pari.ink, fontWeight: '800', marginTop: 4 },
  list: { flex: 1 },
  listContent: { gap: Spacing.sm, paddingBottom: Spacing.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Pari.paper,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Pari.line,
  },
  optionActive: { borderColor: Pari.coral, backgroundColor: '#FDECE8' },
  optionCopy: { flex: 1 },
  optionName: { color: Pari.ink, fontWeight: '800', fontSize: 16 },
  optionBlurb: { color: Pari.muted, marginTop: 2 },
  price: { color: Pari.ink, fontWeight: '800' },
  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: Pari.cream,
  },
  emptyText: { color: Pari.ink, fontSize: 18, fontWeight: '700' },
});
