# Snack Quest

A visual snack picker web app that helps people choose a snack with photo cards, category filters (`All`, `Savory`, `Sweet`, `Drinks`) with live counts, and a **Surprise me** randomizer for the active category.

Styled with a **Claymorphism** cream & orange Design System generated via `ui-ux-pro-max` (`design-system/snack-quest/MASTER.md`).

## Constraints & Architecture

- **Runtime:** Node.js 22 + Express (`server.js`)
- **Frontend:** Plain HTML / CSS / JS (`public/`)
- **API:** `GET /get` returning immutable snack data (`data/snacks.js` with `Object.freeze`)
- **Local Assets:** 9 curated snacks (3 per category) stored in `public/images/`
- **Zero external state:** No database, no login, no runtime AI API

## Run Locally

```bash
npm ci
npm start
# Open http://localhost:3000
```

## Run Tests

```bash
npm test
```

## Deploy to Google Cloud Run (UI-only, No Database)

```bash
gcloud run deploy snack-quest \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated
```
