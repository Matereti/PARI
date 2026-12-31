import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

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

type LeafletMap = {
  setView: (center: [number, number], zoom?: number, options?: { animate?: boolean }) => void;
  fitBounds: (bounds: [number, number][], options?: { padding?: [number, number]; animate?: boolean }) => void;
  getZoom: () => number;
  invalidateSize: () => void;
  remove: () => void;
};

type LeafletLayer = {
  addTo: (layer: unknown) => LeafletLayer;
  bindPopup: (text: string) => LeafletLayer;
  on: (event: string, handler: () => void) => LeafletLayer;
  getLatLng?: () => { lat: number; lng: number };
};

type LeafletApi = {
  map: (element: HTMLElement, options?: { zoomControl?: boolean }) => LeafletMap;
  tileLayer: (url: string, options?: { maxZoom?: number; attribution?: string }) => LeafletLayer;
  layerGroup: () => {
    addTo: (map: LeafletMap) => { clearLayers: () => void };
    clearLayers: () => void;
  };
  polyline: (points: [number, number][], options?: { color?: string; weight?: number }) => LeafletLayer;
  circleMarker: (
    point: [number, number],
    options?: { radius?: number; color?: string; fillColor?: string; fillOpacity?: number },
  ) => LeafletLayer;
  marker: (point: [number, number], options?: { draggable?: boolean; title?: string }) => LeafletLayer;
};

declare global {
  interface Window {
    L?: LeafletApi;
  }
}

function loadLeaflet() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Leaflet requires a browser'));
  }
  if (window.L) {
    return Promise.resolve(window.L);
  }
  if (!document.querySelector('link[data-pari-leaflet]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.setAttribute('data-pari-leaflet', 'true');
    document.head.appendChild(link);
  }
  return new Promise<LeafletApi>((resolve, reject) => {
    const existing = document.querySelector('script[data-pari-leaflet]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.L) {
          resolve(window.L);
        }
      });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.setAttribute('data-pari-leaflet', 'true');
    script.onload = () => {
      if (window.L) {
        resolve(window.L);
      } else {
        reject(new Error('Leaflet failed to load'));
      }
    };
    script.onerror = () => reject(new Error('Leaflet failed to load'));
    document.body.appendChild(script);
  });
}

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
  const host = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<{ clearLayers: () => void } | null>(null);
  const leafletRef = useRef<LeafletApi | null>(null);
  const dragRef = useRef(onPickupDrag);
  const initialCenter = useRef(center);
  const [ready, setReady] = useState(false);
  const easedDriver = useEasedCoordinate(driver);

  useEffect(() => {
    dragRef.current = onPickupDrag;
  }, [onPickupDrag]);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet()
      .then((leaflet) => {
        if (cancelled || !host.current || mapRef.current) {
          return;
        }
        const map = leaflet.map(host.current, { zoomControl: true });
        map.setView([initialCenter.current.latitude, initialCenter.current.longitude], 13);
        leaflet
          .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap',
          })
          .addTo(map);
        layerRef.current = leaflet.layerGroup().addTo(map);
        mapRef.current = map;
        leafletRef.current = leaflet;
        setReady(true);
        setTimeout(() => map.invalidateSize(), 80);
      })
      .catch(() => {
        setReady(false);
      });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const points = [pickup, dropoff, ...route].filter(Boolean) as Coordinate[];
    if (points.length > 1) {
      mapRef.current?.fitBounds(
        points.map((point) => [point.latitude, point.longitude]),
        { padding: [36, 36], animate: true },
      );
      return;
    }
    mapRef.current?.setView([center.latitude, center.longitude], mapRef.current.getZoom(), {
      animate: true,
    });
  }, [center.latitude, center.longitude, dropoff, pickup, ready, route]);

  useEffect(() => {
    const leaflet = leafletRef.current;
    const layer = layerRef.current;
    if (!ready || !leaflet || !layer) {
      return;
    }
    layer.clearLayers();
    if (route.length > 1) {
      leaflet
        .polyline(
          route.map((point) => [point.latitude, point.longitude]),
          { color: Pari.coral, weight: 5 },
        )
        .addTo(layer);
    } else if (pickup && dropoff) {
      leaflet
        .polyline(
          [
            [pickup.latitude, pickup.longitude],
            [dropoff.latitude, dropoff.longitude],
          ],
          { color: Pari.coral, weight: 5 },
        )
        .addTo(layer);
    }
    nearby.forEach((car) => {
      leaflet
        .circleMarker([car.latitude, car.longitude], {
          radius: 7,
          color: Pari.teal,
          fillColor: Pari.teal,
          fillOpacity: 0.9,
        })
        .bindPopup('Nearby PARI')
        .addTo(layer);
    });
    if (pickup) {
      const marker = leaflet.marker([pickup.latitude, pickup.longitude], {
        draggable: Boolean(draggablePickup),
        title: 'Pickup',
      });
      marker.bindPopup('Pickup');
      marker.on('dragend', () => {
        const next = marker.getLatLng?.();
        if (next) {
          dragRef.current?.({ latitude: next.lat, longitude: next.lng });
        }
      });
      marker.addTo(layer);
    }
    if (dropoff) {
      leaflet
        .marker([dropoff.latitude, dropoff.longitude], { title: 'Dropoff' })
        .bindPopup('Dropoff')
        .addTo(layer);
    }
    if (easedDriver) {
      leaflet
        .circleMarker([easedDriver.latitude, easedDriver.longitude], {
          radius: 9,
          color: Pari.navy,
          fillColor: Pari.navy,
          fillOpacity: 1,
        })
        .bindPopup('Driver')
        .addTo(layer);
    }
  }, [dropoff, draggablePickup, easedDriver, nearby, pickup, ready, route]);

  return (
    <View style={styles.wrap}>
      <div ref={host} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: Pari.mapLand,
  },
});
