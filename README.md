# PARI

PARI is an original rideshare app built with Expo. It has its own name, colors, ride types, and flows. It does not use Uber trademarks, assets, source code, or private APIs.

## What works now

- Expo Go on SDK 58
- GPS pickup in Fiji, with a Suva fallback if location is denied or outside Fiji
- Draggable pickup pin
- Destination search, including OpenStreetMap place search through the PARI server
- Road routing and ETAs through OSRM, with a straight-line fallback if routing is unavailable
- Real-time driver offers and trip updates over WebSockets
- GPS smoothing and route snapping
- Fare breakdown, cash or demo wallet payment, ratings, and trip history
- Driver mode with live location sharing

If no live driver accepts within a few seconds, the server assigns a simulated nearby driver so one person can still complete a ride.

## Run

```bash
npm install
npm run server
npx expo start
```

Demo login code: `123456`.

## Maps and keys

No Google Maps or Mapbox key is required for this build:

- Android/iOS in Expo Go use `react-native-maps`
- Web uses OpenStreetMap tiles with Leaflet

A production store build would still need Google Maps keys, a real payments provider, authenticated accounts, and hosted infrastructure. This repo is a working development system, not a live city-scale dispatch network.

## Project layout

- `src/app` — Expo Router screens
- `src/components` — shared UI and maps
- `src/context` — session, booking, and live trip state
- `server` — matching, routing proxy, and WebSocket dispatch
