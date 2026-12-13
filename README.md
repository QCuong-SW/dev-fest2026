# Snack Quest

A visual snack picker web app that helps people choose a snack with photo cards, category filters (`All`, `Savory`, `Sweet`, `Drinks`) with live counts, and a **Surprise me** randomizer for the active category.

Styled with a **Claymorphism** cream & orange Design System generated via `ui-ux-pro-max` (`design-system/snack-quest/MASTER.md`).

## Constraints & Architecture

- **Runtime:** Node.js 22 + Express (`server.js`)
- **Frontend:** Plain HTML / CSS / JS (`public/`)
- **API:** `GET /get` returning immutable snack data (`data/snacks.js` with `Object.freeze`) + `GET /healthz`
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

## Deploy to Google Cloud (Cloud Build -> Artifact Registry -> Cloud Run)

Pipeline: **Cloud Build (`Dockerfile`) -> Artifact Registry -> Cloud Run (`UI + API`)**

### Option A: Google Cloud Shell (Recommended — no local `gcloud` install)

1. Open [Google Cloud Console](https://console.cloud.google.com) and select the project linked to your credit billing account.
2. Open **Cloud Shell** (`>_` top-right) and run:

```bash
git clone https://github.com/QCuong-SW/biblblbllbblbl.git
cd biblblbllbblbl
chmod +x scripts/deploy-gcp.sh
./scripts/deploy-gcp.sh <YOUR_GCP_PROJECT_ID>
```

### Option B: Local Windows PowerShell (with `gcloud` CLI)

```powershell
gcloud auth login
.\scripts\deploy-gcp.ps1 -ProjectId <YOUR_GCP_PROJECT_ID>
```

### Option C: Cloud Build CI/CD Trigger

Connect this repository in **Cloud Build -> Triggers** using `cloudbuild.yaml` (grant `Cloud Run Admin` + `Service Account User` to the Cloud Build service account).
