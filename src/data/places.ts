import { CITY_CENTER } from '@/lib/geo';
import { Place } from '@/lib/types';

export const CURRENT_LOCATION_ID = 'current';

export const SAVED_PLACES: Place[] = [
  {
    id: 'home',
    name: 'Home',
    address: 'Tamavua, Suva',
    coordinate: { latitude: -18.110378, longitude: 178.4412491 },
  },
  {
    id: 'work',
    name: 'Work',
    address: 'University of the South Pacific, Suva',
    coordinate: { latitude: -18.1505456, longitude: 178.4437101 },
  },
];

export const CITY_PLACES: Place[] = [
  {
    id: 'cbd',
    name: 'City centre',
    address: 'Victoria Parade, Suva',
    coordinate: CITY_CENTER,
  },
  {
    id: 'usp',
    name: 'University of the South Pacific',
    address: 'Laucala Campus, Suva',
    coordinate: { latitude: -18.1505456, longitude: 178.4437101 },
  },
  {
    id: 'nausori',
    name: 'Airport terminal',
    address: 'Nausori International Airport',
    coordinate: { latitude: -18.0437369, longitude: 178.5604977 },
  },
  {
    id: 'mhcc',
    name: 'MHCC',
    address: 'Scott Street, Suva',
    coordinate: { latitude: -18.1376826, longitude: 178.4244748 },
  },
  {
    id: 'albert-park',
    name: 'Albert Park',
    address: 'Gladstone Road, Suva',
    coordinate: { latitude: -18.1472227, longitude: 178.4250597 },
  },
  {
    id: 'damodar',
    name: 'Damodar City',
    address: 'Grantham Road, Suva',
    coordinate: { latitude: -18.1458737, longitude: 178.4481365 },
  },
  {
    id: 'lami',
    name: 'Lami Town',
    address: 'Lami, Fiji',
    coordinate: { latitude: -18.1132946, longitude: 178.4067448 },
  },
  {
    id: 'tamavua',
    name: 'Tamavua',
    address: 'Tamavua, Suva',
    coordinate: { latitude: -18.110378, longitude: 178.4412491 },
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
