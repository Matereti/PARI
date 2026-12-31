import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Subtitle, Title } from '@/components/ui';
import { Pari, Spacing } from '@/constants/theme';
import { useTrips } from '@/context/trip-context';
import { formatFare } from '@/lib/geo';

export default function RiderActivityScreen() {
  const { history } = useTrips();
  const rides = history.filter((trip) => trip.role === 'rider');

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Title>Activity</Title>
        <Subtitle>Your PARI trips on this device.</Subtitle>
        {rides.length === 0 ? (
          <Card>
            <Text style={styles.empty}>No trips yet. Request a ride from Home.</Text>
          </Card>
        ) : (
          rides.map((trip) => (
            <Card key={trip.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.route}>
                  {trip.pickup.name} → {trip.dropoff.name}
                </Text>
                <Text style={styles.fare}>{formatFare(trip.fare)}</Text>
              </View>
              <Text style={styles.meta}>
                {trip.product.name} · {trip.driver.name} · {trip.distanceKm.toFixed(1)} km
              </Text>
              <Text style={styles.meta}>
                {new Date(trip.createdAt).toLocaleString()} · {trip.rating ?? '—'} stars
                {trip.paymentMethod ? ` · ${trip.paymentMethod}` : ''}
              </Text>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Pari.cream },
  content: { padding: Spacing.lg, gap: Spacing.md },
  card: { gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  route: { flex: 1, color: Pari.ink, fontWeight: '800', fontSize: 16 },
  fare: { color: Pari.coral, fontWeight: '800' },
  meta: { color: Pari.muted },
  empty: { color: Pari.muted },
});
