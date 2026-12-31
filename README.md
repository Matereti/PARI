# PARI

PARI is an original rideshare prototype built with Expo. It is inspired by the general idea of requesting a ride, then designed as its own product: name, colors, copy, ride types, and flows are original.

This project does **not** use Uber trademarks, assets, source code, or private APIs.

## Run with Expo Go

Expo Go currently supports **Expo SDK 58**, which this app uses.

```bash
npm install
npx expo start
```

Then scan the QR code with Expo Go on your phone.

Demo sign-in:

1. Enter any name and phone number.
2. Use verification code `123456`.
3. Choose **Ride** or **Drive**.

Location permission is optional. If it is denied, PARI falls back to a Nairobi map center so the prototype still works.

## What you can try

- Request a ride: pick a destination, choose a PARI ride type, follow the mock trip, then rate it.
- Review past trips on Activity.
- Switch to Drive from Account, go online, accept a request, and complete a trip.

Maps, matching, payments, and driver supply are simulated for local development. This is not a production dispatch or payments system.

## Project layout

- `src/app` — Expo Router screens
- `src/components` — shared UI and maps
- `src/context` — session and trip state
- `src/data` — mock places, ride types, and drivers
