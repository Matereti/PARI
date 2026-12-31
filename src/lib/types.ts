export type Role = 'rider' | 'driver';

export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type Place = {
  id: string;
  name: string;
  address: string;
  coordinate: Coordinate;
};

export type RideProductId = 'go' | 'comfort' | 'xl' | 'moto';

export type RideProduct = {
  id: RideProductId;
  name: string;
  blurb: string;
  seats: number;
  etaMinutes: number;
  multiplier: number;
};

export type DriverProfile = {
  id: string;
  name: string;
  rating: number;
  vehicle: string;
  plate: string;
  trips: number;
};

export type Session = {
  name: string;
  phone: string;
  role: Role;
};

export type TripStatus =
  | 'idle'
  | 'searching'
  | 'matched'
  | 'arriving'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type FareQuote = {
  base: number;
  distanceFare: number;
  timeFare: number;
  subtotal?: number;
  multiplier: number;
  fare: number;
  distanceKm: number;
  durationMin: number;
};

export type TripRecord = {
  id: string;
  createdAt: string;
  pickup: Place;
  dropoff: Place;
  product: RideProduct;
  fare: number;
  distanceKm: number;
  durationMin: number;
  driver: DriverProfile;
  rating?: number;
  role: Role;
  paymentMethod?: string;
};

export type ActiveTrip = {
  id: string;
  status: TripStatus;
  pickup: Place;
  dropoff: Place;
  product: RideProduct;
  fare: number;
  distanceKm: number;
  durationMin: number;
  driver: DriverProfile | null;
  driverCoordinate: Coordinate;
  route?: Coordinate[];
  etaMin?: number;
  quote?: FareQuote;
};
