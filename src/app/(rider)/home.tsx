import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RideMap } from '@/components/ride-map';
import { Card, PrimaryButton } from '@/components/ui';
import { Pari, Radius, Spacing } from '@/constants/theme';
import { useBooking } from '@/context/booking-context';
import { useSession } from '@/context/session-context';
import { useTrips } from '@/context/trip-context';
import { currentPlace, SAVED_PLACES } from '@/data/places';
import { usePickupLocation } from '@/hooks/use-pickup-location';

export default function RiderHomeScreen() {
  const { session } = useSession();
  const { pickup, setPickup, setDropoff } = useBooking();
  const { nearby, connected } = useTrips();
  const location = usePickupLocation();

  useEffect(() => {
    setPickup(location.pickup);
  }, [location.pickup, setPickup]);

  return (
    <View style={styles.flex}>
      <RideMap
        center={pickup.coordinate}
        pickup={pickup.coordinate}
        nearby={nearby}
        draggablePickup
        onPickupDrag={(coordinate) =>
          setPickup({
            ...currentPlace(coordinate),
            name: 'Pinned pickup',
            address: 'Dragged pickup point',
          })
        }
      />
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topChip}>
          <Text style={styles.hello}>Hi {session?.name.split(' ')[0]}</Text>
          <Text style={styles.meta}>
            {connected ? `${nearby.length} live PARI cars` : 'Connecting to PARI…'}
          </Text>
        </View>
        <Card style={styles.sheet}>
          <Text style={styles.sheetTitle}>Going somewhere?</Text>
          <Text style={styles.hint}>Drag the pickup pin if you are not at the exact spot.</Text>
          <Pressable style={styles.search} onPress={() => router.push('/search')}>
            <Text style={styles.searchText}>Search a destination</Text>
          </Pressable>
          <View style={styles.saved}>
            {SAVED_PLACES.map((place) => (
              <Pressable
                key={place.id}
                style={styles.savedItem}
                onPress={() => {
                  setDropoff(place);
                  router.push('/choose-ride');
                }}>
                <Text style={styles.savedName}>{place.name}</Text>
                <Text style={styles.savedAddress}>{place.address}</Text>
              </Pressable>
            ))}
          </View>
          <PrimaryButton label="Plan a ride" onPress={() => router.push('/search')} />
        </Card>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Pari.cream },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  topChip: {
    alignSelf: 'flex-start',
    backgroundColor: Pari.paper,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Pari.line,
  },
  hello: { color: Pari.ink, fontWeight: '800', fontSize: 16 },
  meta: { color: Pari.muted, marginTop: 2 },
  sheet: { gap: Spacing.md },
  sheetTitle: { color: Pari.ink, fontSize: 22, fontWeight: '800' },
  hint: { color: Pari.muted, marginTop: -8 },
  search: {
    backgroundColor: Pari.cream,
    borderRadius: Radius.md,
    minHeight: 50,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  searchText: { color: Pari.muted, fontSize: 16 },
  saved: { flexDirection: 'row', gap: Spacing.sm },
  savedItem: {
    flex: 1,
    backgroundColor: Pari.tealSoft,
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  savedName: { color: Pari.teal, fontWeight: '800' },
  savedAddress: { color: Pari.ink, fontSize: 12, marginTop: 2 },
});
