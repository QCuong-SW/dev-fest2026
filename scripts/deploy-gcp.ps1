param(
  [Parameter(Mandatory = $false)]
  [string]$ProjectId = "",
  [string]$Region = "asia-southeast1",
  [string]$Repo = "snack-quest",
  [string]$Service = "snack-quest"
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command gcloud -ErrorAction SilentlyContinue)) {
  Write-Error "gcloud CLI not found. Install via 'winget install Google.CloudSDK' or run ./scripts/deploy-gcp.sh in Google Cloud Shell."
}

if (-not $ProjectId) {
  $ProjectId = (gcloud config get-value project 2>$null).Trim()
}

if (-not $ProjectId) {
  Write-Error "Provide -ProjectId <GCP_PROJECT_ID> or run: gcloud config set project <GCP_PROJECT_ID>"
}

$Tag = (git rev-parse --short HEAD 2>$null)
if (-not $Tag) { $Tag = Get-Date -Format "yyyyMMddHHmmss" }

$Image = "$Region-docker.pkg.dev/$ProjectId/$Repo/$Service`:$Tag"

Write-Host "==> Project: $ProjectId | Region: $Region | Service: $Service"
Write-Host "==> Image:   $Image"
gcloud config set project $ProjectId

Write-Host "==> 1/4 Enabling Cloud Build, Artifact Registry, and Cloud Run APIs..."
gcloud services enable cloudbuild.googleapis.com artifactregistry.googleapis.com run.googleapis.com

Write-Host "==> 2/4 Ensuring Artifact Registry repository '$Repo' exists..."
gcloud artifacts repositories describe $Repo --location=$Region 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  gcloud artifacts repositories create $Repo `
    --repository-format=docker `
    --location=$Region `
    --description="Snack Quest container images"
}

Write-Host "==> 3/4 Cloud Build (Dockerfile) -> Artifact Registry..."
gcloud builds submit --tag $Image .

Write-Host "==> 4/4 Artifact Registry -> Cloud Run (UI + API, no database)..."
gcloud run deploy $Service `
  --image $Image `
  --region $Region `
  --platform managed `
  --port 8080 `
  --allow-unauthenticated `
  --min-instances 0 `
  --max-instances 3 `
  --memory 256Mi

$url = gcloud run services describe $Service --region=$Region --format="value(status.url)"
Write-Host ""
Write-Host "Deployed Snack Quest to Cloud Run: $url" -ForegroundColor Green
Write-Host "Health check: $url/healthz"
Write-Host "API check:    $url/get"
