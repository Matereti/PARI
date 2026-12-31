import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Subtitle, Title } from '@/components/ui';
import { Pari, Spacing } from '@/constants/theme';
import { useTrips } from '@/context/trip-context';
import { formatFare } from '@/lib/geo';

export default function DriverTripsScreen() {
  const { history } = useTrips();
  const trips = history.filter((trip) => trip.role === 'driver');
  const earnings = trips.reduce((sum, trip) => sum + trip.fare, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Title>Trips</Title>
        <Subtitle>Demo earnings on this device: {formatFare(earnings)}</Subtitle>
        {trips.length === 0 ? (
          <Card>
            <Text style={styles.empty}>Go online and complete a request to see trips here.</Text>
          </Card>
        ) : (
          trips.map((trip) => (
            <Card key={trip.id} style={styles.card}>
              <Text style={styles.route}>
                {trip.pickup.name} → {trip.dropoff.name}
              </Text>
              <Text style={styles.meta}>
                {formatFare(trip.fare)} · {new Date(trip.createdAt).toLocaleString()}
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
  route: { color: Pari.ink, fontWeight: '800', fontSize: 16 },
  meta: { color: Pari.muted },
  empty: { color: Pari.muted },
});
