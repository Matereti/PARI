import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { Pari } from '@/constants/theme';
import { Coordinate } from '@/lib/types';

type RideMapProps = {
  center: Coordinate;
  pickup?: Coordinate | null;
  dropoff?: Coordinate | null;
  driver?: Coordinate | null;
  nearby?: Coordinate[];
};

export function RideMap({ center, pickup, dropoff, driver, nearby = [] }: RideMapProps) {
  return (
    <View style={styles.wrap}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={{
          ...center,
          latitudeDelta: 0.06,
          longitudeDelta: 0.06,
        }}
        region={{
          ...center,
          latitudeDelta: 0.06,
          longitudeDelta: 0.06,
        }}>
        {nearby.map((car, index) => (
          <Marker
            key={`car-${index}`}
            coordinate={car}
            pinColor={Pari.teal}
            title="Nearby PARI"
          />
        ))}
        {pickup ? <Marker coordinate={pickup} pinColor={Pari.teal} title="Pickup" /> : null}
        {dropoff ? <Marker coordinate={dropoff} pinColor={Pari.coral} title="Dropoff" /> : null}
        {driver ? <Marker coordinate={driver} pinColor={Pari.navy} title="Driver" /> : null}
        {pickup && dropoff ? (
          <Polyline
            coordinates={[pickup, dropoff]}
            strokeColor={Pari.coral}
            strokeWidth={4}
          />
        ) : null}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: Pari.mapLand,
  },
});
