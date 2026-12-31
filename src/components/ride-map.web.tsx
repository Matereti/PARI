import { StyleSheet, Text, View } from 'react-native';

import { Pari } from '@/constants/theme';
import { projectToMap } from '@/lib/geo';
import { Coordinate } from '@/lib/types';

type RideMapProps = {
  center: Coordinate;
  pickup?: Coordinate | null;
  dropoff?: Coordinate | null;
  driver?: Coordinate | null;
  nearby?: Coordinate[];
};

function Pin({
  coordinate,
  color,
  label,
}: {
  coordinate: Coordinate;
  color: string;
  label: string;
}) {
  const point = projectToMap(coordinate, 100, 100);
  return (
    <View style={[styles.pin, { left: `${point.x}%`, top: `${point.y}%`, backgroundColor: color }]}>
      <Text style={styles.pinLabel}>{label}</Text>
    </View>
  );
}

export function RideMap({ pickup, dropoff, driver, nearby = [] }: RideMapProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.park} />
      <View style={styles.water} />
      <View style={[styles.road, styles.roadH]} />
      <View style={[styles.road, styles.roadV]} />
      <View style={[styles.road, styles.roadDiag]} />
      {nearby.map((car, index) => {
        const point = projectToMap(car, 100, 100);
        return (
          <View
            key={`car-${index}`}
            style={[styles.car, { left: `${point.x}%`, top: `${point.y}%` }]}
          />
        );
      })}
      {pickup ? <Pin coordinate={pickup} color={Pari.teal} label="A" /> : null}
      {dropoff ? <Pin coordinate={dropoff} color={Pari.coral} label="B" /> : null}
      {driver ? <Pin coordinate={driver} color={Pari.navy} label="•" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: Pari.mapLand,
    overflow: 'hidden',
  },
  park: {
    position: 'absolute',
    width: '34%',
    height: '28%',
    left: '8%',
    top: '18%',
    backgroundColor: Pari.mapPark,
    borderRadius: 40,
  },
  water: {
    position: 'absolute',
    width: '42%',
    height: '18%',
    right: '-6%',
    bottom: '8%',
    backgroundColor: Pari.mapWater,
    borderRadius: 80,
  },
  road: {
    position: 'absolute',
    backgroundColor: Pari.mapRoad,
  },
  roadH: {
    height: 18,
    width: '120%',
    top: '48%',
    left: '-10%',
  },
  roadV: {
    width: 16,
    height: '120%',
    left: '46%',
    top: '-10%',
  },
  roadDiag: {
    height: 12,
    width: '90%',
    top: '30%',
    left: '10%',
    transform: [{ rotate: '-24deg' }],
  },
  car: {
    position: 'absolute',
    width: 10,
    height: 10,
    marginLeft: -5,
    marginTop: -5,
    borderRadius: 5,
    backgroundColor: Pari.teal,
  },
  pin: {
    position: 'absolute',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinLabel: {
    color: Pari.paper,
    fontWeight: '800',
    fontSize: 12,
  },
});
