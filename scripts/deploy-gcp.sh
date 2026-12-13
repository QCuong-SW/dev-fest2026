#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${1:-$(gcloud config get-value project 2>/dev/null || true)}"
REGION="${REGION:-asia-southeast1}"
REPO="${REPO:-snack-quest}"
SERVICE="${SERVICE:-snack-quest}"
TAG="${TAG:-$(git rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M%S)}"

if [[ -z "$PROJECT_ID" ]]; then
  echo "Usage: ./scripts/deploy-gcp.sh <GCP_PROJECT_ID>"
  echo "Or set a default project first: gcloud config set project <GCP_PROJECT_ID>"
  exit 1
fi

IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${SERVICE}:${TAG}"

echo "==> Project: $PROJECT_ID | Region: $REGION | Service: $SERVICE"
echo "==> Image:   $IMAGE"
gcloud config set project "$PROJECT_ID"

echo "==> 1/4 Enabling Cloud Build, Artifact Registry, and Cloud Run APIs..."
gcloud services enable \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  run.googleapis.com

echo "==> 2/4 Ensuring Artifact Registry repository '$REPO' exists..."
if ! gcloud artifacts repositories describe "$REPO" --location="$REGION" >/dev/null 2>&1; then
  gcloud artifacts repositories create "$REPO" \
    --repository-format=docker \
    --location="$REGION" \
    --description="Snack Quest container images"
fi

echo "==> 3/4 Cloud Build (Dockerfile) -> Artifact Registry..."
gcloud builds submit --tag "$IMAGE" .

echo "==> 4/4 Artifact Registry -> Cloud Run (UI + API, no database)..."
gcloud run deploy "$SERVICE" \
  --image "$IMAGE" \
  --region "$REGION" \
  --platform managed \
  --port 8080 \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 3 \
  --memory 256Mi

URL="$(gcloud run services describe "$SERVICE" --region="$REGION" --format='value(status.url)')"
echo ""
echo "Deployed Snack Quest to Cloud Run: $URL"
echo "Health check: ${URL}/healthz"
echo "API check:    ${URL}/get"
