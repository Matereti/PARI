import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RideMap } from '@/components/ride-map';
import { Card, GhostButton, PrimaryButton } from '@/components/ui';
import { Pari, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session-context';
import { useTrips } from '@/context/trip-context';
import { useLiveLocation } from '@/hooks/use-live-location';
import { formatFare } from '@/lib/geo';
import { createId, nowIso } from '@/lib/id';

export default function DriverHomeScreen() {
  const { session } = useSession();
  const {
    connected,
    offer,
    activeTrip,
    setDriverOnline,
    sendDriverLocation,
    acceptOffer,
    declineOffer,
    setDriverTripStatus,
    addDriverTrip,
  } = useTrips();
  const [online, setOnline] = useState(false);
  const coordinate = useLiveLocation(online, activeTrip?.route ?? []);

  useEffect(() => {
    if (online) {
      sendDriverLocation(coordinate);
    }
  }, [online, coordinate, sendDriverLocation]);

  const finishTrip = async () => {
    if (!activeTrip) {
      return;
    }
    setDriverTripStatus('completed');
    await addDriverTrip({
      id: createId('drive'),
      createdAt: nowIso(),
      pickup: activeTrip.pickup,
      dropoff: activeTrip.dropoff,
      product: activeTrip.product,
      fare: activeTrip.fare,
      distanceKm: activeTrip.distanceKm,
      durationMin: activeTrip.durationMin,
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
  };

  return (
    <View style={styles.flex}>
      <RideMap
        center={coordinate}
        pickup={offer?.pickup.coordinate ?? activeTrip?.pickup.coordinate}
        dropoff={activeTrip?.dropoff.coordinate}
        driver={coordinate}
        route={activeTrip?.route}
      />
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <Card style={styles.sheet}>
          <Text style={styles.title}>{online ? 'PARI Drive' : 'You are offline'}</Text>
          <Text style={styles.meta}>
            {connected ? 'Live dispatch connected.' : 'Waiting for PARI server…'}
          </Text>
          <Text style={styles.meta}>
            {!online && 'Go online to share GPS and receive nearby requests.'}
            {online && !offer && !activeTrip && 'Looking for riders near you…'}
            {offer && `${offer.pickup.name} → ${offer.dropoff.name}`}
            {activeTrip?.status === 'matched' && `Head to ${activeTrip.pickup.name}`}
            {activeTrip?.status === 'arrived' && 'Rider is boarding.'}
            {activeTrip?.status === 'in_progress' && `Drop off at ${activeTrip.dropoff.name}`}
          </Text>

          {offer ? (
            <Text style={styles.fare}>
              {formatFare(offer.quote.fare)} · {offer.quote.distanceKm.toFixed(1)} km
            </Text>
          ) : null}

          {!online ? (
            <PrimaryButton
              label="Go online"
              onPress={() => {
                setOnline(true);
                setDriverOnline(true, coordinate);
              }}
            />
          ) : (
            <GhostButton
              label="Go offline"
              onPress={() => {
                setOnline(false);
                setDriverOnline(false);
              }}
            />
          )}

          {offer ? (
            <>
              <PrimaryButton label="Accept request" onPress={acceptOffer} />
              <GhostButton label="Decline" onPress={declineOffer} />
            </>
          ) : null}
          {activeTrip?.status === 'matched' || activeTrip?.status === 'arriving' ? (
            <PrimaryButton label="Arrived at pickup" onPress={() => setDriverTripStatus('arrived')} />
          ) : null}
          {activeTrip?.status === 'arrived' ? (
            <PrimaryButton label="Start trip" onPress={() => setDriverTripStatus('in_progress')} />
          ) : null}
          {activeTrip?.status === 'in_progress' ? (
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
