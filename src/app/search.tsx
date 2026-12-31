import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Field } from '@/components/ui';
import { Pari, Radius, Spacing } from '@/constants/theme';
import { useBooking } from '@/context/booking-context';
import { CITY_PLACES, SAVED_PLACES } from '@/data/places';
import { searchRemotePlaces } from '@/lib/api';
import { Place } from '@/lib/types';

export default function SearchScreen() {
  const { pickup, setDropoff } = useBooking();
  const [query, setQuery] = useState('');
  const [remote, setRemote] = useState<Place[]>([]);

  const localPlaces = useMemo(() => {
    const all = [...SAVED_PLACES, ...CITY_PLACES];
    const q = query.trim().toLowerCase();
    if (!q) {
      return all;
    }
    return all.filter(
      (place) =>
        place.name.toLowerCase().includes(q) || place.address.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      searchRemotePlaces(q)
        .then((places) => {
          if (!cancelled) {
            setRemote(places);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setRemote([]);
          }
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const places = [
    ...localPlaces,
    ...(query.trim().length < 3
      ? []
      : remote.filter((place) => !localPlaces.some((item) => item.id === place.id))),
  ];

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.pickup}>Pickup · {pickup.name}</Text>
        <Field
          placeholder="Search places, streets, or landmarks"
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {places.map((place) => (
          <Pressable
            key={`${place.id}-${place.name}`}
            style={styles.row}
            onPress={() => {
              setDropoff(place);
              router.push('/choose-ride');
            }}>
            <View style={styles.marker} />
            <View style={styles.copy}>
              <Text style={styles.name}>{place.name}</Text>
              <Text style={styles.address}>{place.address}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Pari.cream },
  header: { padding: Spacing.lg, gap: Spacing.md },
  pickup: { color: Pari.teal, fontWeight: '700' },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.sm },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
    backgroundColor: Pari.paper,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Pari.line,
  },
  marker: { width: 12, height: 12, borderRadius: 6, backgroundColor: Pari.coral },
  copy: { flex: 1 },
  name: { color: Pari.ink, fontWeight: '800', fontSize: 16 },
  address: { color: Pari.muted, marginTop: 2 },
});
