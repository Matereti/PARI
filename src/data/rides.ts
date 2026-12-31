import { DriverProfile, RideProduct } from '@/lib/types';

export const RIDE_PRODUCTS: RideProduct[] = [
  {
    id: 'go',
    name: 'PARI Go',
    blurb: 'Everyday rides nearby',
    seats: 4,
    etaMinutes: 4,
    multiplier: 1,
  },
  {
    id: 'comfort',
    name: 'PARI Comfort',
    blurb: 'Newer cars, extra legroom',
    seats: 4,
    etaMinutes: 6,
    multiplier: 1.28,
  },
  {
    id: 'xl',
    name: 'PARI XL',
    blurb: 'Room for the whole group',
    seats: 6,
    etaMinutes: 8,
    multiplier: 1.55,
  },
  {
    id: 'moto',
    name: 'PARI Moto',
    blurb: 'Fast solo trips through traffic',
    seats: 1,
    etaMinutes: 3,
    multiplier: 0.72,
  },
];

export const MOCK_DRIVERS: DriverProfile[] = [
  {
    id: 'd1',
    name: 'Amina K.',
    rating: 4.92,
    vehicle: 'Silver hatchback',
    plate: 'KDA 214P',
    trips: 1840,
  },
  {
    id: 'd2',
    name: 'Brian O.',
    rating: 4.88,
    vehicle: 'White sedan',
    plate: 'KDG 903R',
    trips: 1266,
  },
  {
    id: 'd3',
    name: 'Faith M.',
    rating: 4.96,
    vehicle: 'Blue compact SUV',
    plate: 'KCX 441T',
    trips: 2104,
  },
];

export const NEARBY_CARS = [
  { id: 'c1', latitude: -1.283, longitude: 36.821 },
  { id: 'c2', latitude: -1.291, longitude: 36.809 },
  { id: 'c3', latitude: -1.278, longitude: 36.812 },
  { id: 'c4', latitude: -1.295, longitude: 36.824 },
  { id: 'c5', latitude: -1.27, longitude: 36.818 },
];
