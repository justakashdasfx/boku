# Boku

A tiny pixel companion for the browser. Three screens — **Companion**, **Clock**, **Focus** — switched by dragging the tick-mark rail on the side.

- **Companion** — Boku blinks, glances around, hops when tapped, naps when left alone.
- **Clock** — big tabular time, date, and a seconds bar.
- **Focus** — 25 minute focus / 5 minute break timer that switches automatically, with a daily session tally.

Installable as a PWA (landscape, fullscreen) and works offline. No build step, no dependencies — plain HTML, CSS and JS.

## Files

| File | Purpose |
|---|---|
| `index.html` | App shell, styles and logic |
| `manifest.json` | PWA manifest |
| `sw.js` | Service worker (offline shell, font caching) |
| `icon.svg`, `icons/` | App icons (SVG + PNG for iOS/Android) |
| `vercel.json` | Cache and content-type headers |

## Run locally

Open `index.html`, or serve the folder:

```sh
python3 -m http.server 8080
```

## Deploy

Static site. Push to `main` and Vercel deploys it as-is (or run `vercel --prod`).
