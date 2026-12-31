import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

import { currentPlace } from '@/data/places';
import { CITY_CENTER } from '@/lib/geo';
import { Place, RideProduct } from '@/lib/types';
import { RIDE_PRODUCTS } from '@/data/rides';

type BookingContextValue = {
  pickup: Place;
  dropoff: Place | null;
  product: RideProduct;
  setPickup: (place: Place) => void;
  setDropoff: (place: Place | null) => void;
  setProduct: (product: RideProduct) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [pickup, setPickup] = useState<Place>(currentPlace(CITY_CENTER));
  const [dropoff, setDropoff] = useState<Place | null>(null);
  const [product, setProduct] = useState<RideProduct>(RIDE_PRODUCTS[0]);

  const value = useMemo(
    () => ({ pickup, dropoff, product, setPickup, setDropoff, setProduct }),
    [pickup, dropoff, product],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const value = useContext(BookingContext);
  if (!value) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return value;
}
