import { CITY_CENTER } from '@/lib/geo';
import { Place } from '@/lib/types';

export const CURRENT_LOCATION_ID = 'current';

export const SAVED_PLACES: Place[] = [
  {
    id: 'home',
    name: 'Home',
    address: 'Kilimani, Nairobi',
    coordinate: { latitude: -1.2921, longitude: 36.785 },
  },
  {
    id: 'work',
    name: 'Work',
    address: 'Westlands, Nairobi',
    coordinate: { latitude: -1.2676, longitude: 36.8065 },
  },
];

export const CITY_PLACES: Place[] = [
  {
    id: 'cbd',
    name: 'City centre',
    address: 'Kenyatta Avenue, Nairobi',
    coordinate: CITY_CENTER,
  },
  {
    id: 'westlands',
    name: 'Westlands Square',
    address: 'Waiyaki Way, Nairobi',
    coordinate: { latitude: -1.2673, longitude: 36.811 },
  },
  {
    id: 'jkia',
    name: 'Airport terminal',
    address: 'JKIA, Nairobi',
    coordinate: { latitude: -1.3192, longitude: 36.9278 },
  },
  {
    id: 'karen',
    name: 'Karen Hub',
    address: 'Karen Road, Nairobi',
    coordinate: { latitude: -1.3197, longitude: 36.708 },
  },
  {
    id: 'two-rivers',
    name: 'Two Rivers',
    address: 'Limuru Road, Nairobi',
    coordinate: { latitude: -1.211, longitude: 36.797 },
  },
  {
    id: 'gigiri',
    name: 'Gigiri Court',
    address: 'UN Avenue, Nairobi',
    coordinate: { latitude: -1.233, longitude: 36.814 },
  },
  {
    id: 'yaya',
    name: 'Yaya Centre',
    address: 'Argwings Kodhek Road, Nairobi',
    coordinate: { latitude: -1.2928, longitude: 36.7876 },
  },
  {
    id: 'jkml',
    name: 'National library',
    address: 'Moi Avenue, Nairobi',
    coordinate: { latitude: -1.2833, longitude: 36.8247 },
  },
];

export function currentPlace(coordinate = CITY_CENTER): Place {
  return {
    id: CURRENT_LOCATION_ID,
    name: 'Current location',
    address: 'Pickup near you',
    coordinate,
  };
}
