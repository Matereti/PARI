import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RideMap } from '@/components/ride-map';
import { PrimaryButton } from '@/components/ui';
import { Pari, Radius, Spacing } from '@/constants/theme';
import { useBooking } from '@/context/booking-context';
import { useTrips } from '@/context/trip-context';
import { RIDE_PRODUCTS } from '@/data/rides';
import { estimateTrip } from '@/lib/fare';
import { formatKes } from '@/lib/geo';

export default function ChooseRideScreen() {
  const { pickup, dropoff, product, setProduct } = useBooking();
  const { requestRide } = useTrips();

  if (!dropoff) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Choose a destination first.</Text>
        <PrimaryButton label="Search places" onPress={() => router.replace('/search')} />
      </View>
    );
  }

  const selected = estimateTrip(pickup, dropoff, product);

  return (
    <View style={styles.screen}>
      <View style={styles.map}>
        <RideMap
          center={pickup.coordinate}
          pickup={pickup.coordinate}
          dropoff={dropoff.coordinate}
        />
      </View>
      <View style={styles.sheet}>
        <Text style={styles.route}>
          {pickup.name} → {dropoff.name}
        </Text>
        <Text style={styles.meta}>
          {selected.distanceKm.toFixed(1)} km · about {selected.durationMin} min
        </Text>
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {RIDE_PRODUCTS.map((item) => {
            const estimate = estimateTrip(pickup, dropoff, item);
            const active = item.id === product.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setProduct(item)}
                style={[styles.option, active && styles.optionActive]}>
                <View style={styles.optionCopy}>
                  <Text style={styles.optionName}>{item.name}</Text>
                  <Text style={styles.optionBlurb}>
                    {item.blurb} · {item.seats} seats · {item.etaMinutes} min
                  </Text>
                </View>
                <Text style={styles.price}>{formatKes(estimate.fare)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <PrimaryButton
          label={`Request ${product.name}`}
          onPress={() => {
            requestRide(pickup, dropoff, product);
            router.replace('/trip');
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Pari.cream },
  map: { height: 240 },
  sheet: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  route: { color: Pari.ink, fontSize: 20, fontWeight: '800' },
  meta: { color: Pari.muted, marginBottom: Spacing.sm },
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
  optionActive: {
    borderColor: Pari.coral,
    backgroundColor: '#FDECE8',
  },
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
