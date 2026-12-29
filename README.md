# sport-app

Privates Lauf-Dashboard (Login erforderlich). Backend: Supabase-Projekt `sport`, Daten aus RunGap (Webhook) und Apple Health. **Keine Lauf- oder Routendaten im Repo.**

- `index.html`: App in einer Datei, Anmeldung über Supabase Auth, Zugriff nur für das Konto des Besitzers (RLS-Policy).
- `vendor/`: supabase-js lokal eingebunden (Version und Prüfsumme in `vendor/README.txt`).
- `manifest.webmanifest`, Icons: Home-Symbol. **Kein Offline-Modus** (Entscheidung Tobias); `sw.js` räumt nur alte Installationen auf.
- `.github/workflows/keepalive.yml`: tägliche Abfrage, damit das Gratis-Projekt nicht pausiert.

## Test
`node tests/app-test.mjs` prüft die App mit erfundenen Testdaten und nachgebauter Datenbank (Playwright, ohne Netz). Chrome-Pfad optional über `CHROME=/pfad/zu/chrome`.

## Bewusst nicht umgesetzt
- Strava-Titel oder andere Strava-API-Daten speichern (Strava-API-Regeln).
- Prognose der Rennzeit: aus den vorhandenen Daten nicht belastbar.

## Karte, Plan, RPE
Karte: Leaflet (vendor/, BSD-2) mit OpenStreetMap-Kacheln; der Kartendienst sieht den angezeigten Ausschnitt. Tabellen `run_feedback` (RPE, Beine) und `plan_items` (nächster Lauf) liegen in Supabase, nur für den Besitzer lesbar.
