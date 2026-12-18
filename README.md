# Boku

A tiny pixel companion for the browser. Seven screens — **Companion**, **Clock**, **Focus**, **Timer**, **Now playing**, **Deck**, **Weather** — switched by dragging the tick-mark rail, or by swiping up and down on the stage.

- **Companion** — Boku floats, blinks, glances around, hops when tapped, and reacts to sound when listening is on.
- **Clock** — big tabular time, date, and a seconds bar; drag the rail to change time zone.
- **Focus** — 25 minute focus / 5 minute break timer with a daily session tally.
- **Timer** — minute countdown or stopwatch, set from the rail.
- **Now playing** — current track, transport buttons and volume for Spotify or Music (Mac helper).
- **Deck** — macro buttons defined in the Mac helper settings.
- **Weather** — 12 hour temperature and condition forecast from Open-Meteo.

Installable as a PWA (landscape, fullscreen) and works offline. No build step, no dependencies — plain HTML, CSS and JS.

## Files

| File | Purpose |
|---|---|
| `index.html` | App shell, styles and logic |
| `manifest.json` | PWA manifest |
| `sw.js` | Service worker (offline shell, font caching) |
| `icon.svg`, `icons/` | App icons (SVG + PNG for iOS/Android) |
| `vercel.json` | Cache and content-type headers |
| `boku-mac/` | Optional Electron menu bar helper that serves the app over HTTPS on your Wi-Fi and adds Mac controls |
| `helper.js`, `settings.html` | Standalone helper server and its settings page |

## Run locally

Open `index.html`, or serve the folder:

```sh
python3 -m http.server 8080
```

## Mac helper

```sh
cd boku-mac
npm install
npm start        # menu bar app, shows a QR code for the phone
npm run dist     # build a DMG
```

The helper listens on port 7878 over HTTPS with a self-signed certificate and has no authentication, so treat it as a tool for your own trusted network only.

## Deploy

Static site. Push to `main` and Vercel deploys it as-is (or run `vercel --prod`). Mac-only screens show a fallback when the helper is not reachable.
