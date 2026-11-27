# JEEVAN 360

Production-Oriented Mobile-First Disaster Intelligence & Emergency Response Application for Nepal.

## Architecture

JEEVAN 360 is built as a mobile-first Progressive Web Application (PWA) with a modular Node.js/Express backend, persistent storage, real-time WebSocket event bus, scientific multi-hazard risk engine, and bilingual English/Nepali localization.

### Features

- Mobile-first layout with persistent bottom navigation (Home, Map, Alerts, SOS, Profile).
- Facebook-style interactive notification center with category filtering, unread counter, mark as read/unread, dismiss, and direct deep-links.
- Interactive multi-hazard Nepal disaster map with Leaflet, GPS geolocation, river gauges, landslide zones, seismic aftershocks, fire weather, and emergency facilities.
- Multi-hazard scientific risk calculation engine (Floods, Landslides, Earthquakes, Extreme Weather, Forest Fires).
- Emergency SOS assistance workflow with GPS auto-detection, landmark description, victim count stepper, medical flag, double confirmation, and live lifecycle tracking.
- Government Command Center with role-based access for NDRRMA officers, APF commanders, medical coordinators, and admins.
- Human-in-the-loop alert authorization workflow: review, edit, approve, reject, publish.
- Real-time SAR team coordination and hospital trauma/ICU bed capacity tracking.
- Offline-first capabilities with Service Worker, IndexedDB queueing, and automatic background sync.
- Interactive Jeevan AI disaster intelligence assistant with offline heuristic fallbacks.
- 100% Bilingual support (English and Nepali).

## Getting Started

1. Clone or navigate to the repository:
```bash
cd c:\Users\Dell\OneDrive\Documents\JIBAN
```

2. Install dependencies:
```bash
npm install
```

3. Run verification tests:
```bash
npm test
```

4. Start the application:
```bash
npm start
```

5. Access the application:
Open `http://localhost:3000` in any mobile browser or desktop browser.
