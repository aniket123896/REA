# ParkEasy — Smart Parking Booking Platform (Pune MVP)

A modern React + Vite MVP for discovering, filtering, reserving, and managing parking slots across Pune using LocalStorage persistence and overlap-free slot scheduling.

> **Note:** All parking locations, slot counts, rates, and pre-seeded bookings in this app are **demonstration data** stored locally in your browser. No real payments or live sensor feeds are connected.

## Features

- **Home Page**: Hero search with autocomplete suggestions across Pune areas, vehicle/date selectors, 3-step guide, and featured parking locations.
- **Parking Listings (8 Pune Hubs)**:
  - FC Road
  - Kothrud
  - Swargate
  - Shivajinagar
  - Baner
  - Hinjawadi
  - Viman Nagar
  - Pune Railway Station
  - Live search, vehicle type filter (`Car`, `Bike`, `SUV`, `EV`), covered-only toggle, max hourly rate slider, date/time window availability preview, and sorting.
- **Details & Booking Flow**: Interactive zone-grouped bay picker with vehicle compatibility checks, strict half-open interval overlap prevention (`[entry, exit)`), inline form validation, and live automatic pricing (`Total price = Parking hours × Hourly rate`).
- **Booking Confirmation Pass**: Unique `PE-YYYY-XXXXXX` booking ID with copy button, printable demo pass view, duration/rate breakdown, and confirmation status.
- **My Bookings**: Summary stats, **Upcoming** / **History** / **All** tabs, booking cancellation with confirmation modal (immediately releases the slot), and a Reset Demo Data control.

## Tech Stack

- React 18 + Vite 6
- React Router DOM 6
- Lucide React Icons
- Vanilla CSS (custom design tokens, responsive layout)
- Browser `localStorage` for persistent bookings

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
