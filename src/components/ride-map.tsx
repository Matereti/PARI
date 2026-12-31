import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { Pari } from '@/constants/theme';
import { useEasedCoordinate } from '@/lib/motion';
import { Coordinate } from '@/lib/types';

export type RideMapProps = {
  center: Coordinate;
  pickup?: Coordinate | null;
  dropoff?: Coordinate | null;
  driver?: Coordinate | null;
  nearby?: Coordinate[];
  route?: Coordinate[];
  draggablePickup?: boolean;
  onPickupDrag?: (coordinate: Coordinate) => void;
};

export function RideMap({
  center,
  pickup,
  dropoff,
  driver,
  nearby = [],
  route = [],
  draggablePickup,
  onPickupDrag,
}: RideMapProps) {
  const easedDriver = useEasedCoordinate(driver);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    const points = [pickup, dropoff, ...route].filter(Boolean) as Coordinate[];
    if (points.length > 1) {
      mapRef.current?.fitToCoordinates(points, {
        edgePadding: { top: 48, right: 48, bottom: 48, left: 48 },
        animated: true,
      });
    }
  }, [dropoff, pickup, route]);

  return (
    <View style={styles.wrap}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          ...center,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsMyLocationButton
        toolbarEnabled={false}>
        {nearby.map((car, index) => (
          <Marker key={`car-${index}`} coordinate={car} pinColor={Pari.teal} title="Nearby PARI" />
        ))}
        {pickup ? (
          <Marker
            coordinate={pickup}
            pinColor={Pari.teal}
            title="Pickup"
            draggable={draggablePickup}
            onDragEnd={(event) => onPickupDrag?.(event.nativeEvent.coordinate)}
          />
        ) : null}
        {dropoff ? <Marker coordinate={dropoff} pinColor={Pari.coral} title="Dropoff" /> : null}
        {easedDriver ? <Marker coordinate={easedDriver} pinColor={Pari.navy} title="Driver" /> : null}
        {route.length > 1 ? (
          <Polyline coordinates={route} strokeColor={Pari.coral} strokeWidth={4} />
        ) : pickup && dropoff ? (
          <Polyline coordinates={[pickup, dropoff]} strokeColor={Pari.coral} strokeWidth={4} />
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
