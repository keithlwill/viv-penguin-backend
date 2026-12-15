# Deploying to Cloud Run

Replaces the old App Engine deploy (`app.yaml`, Node 16, which is end-of-life).
The service now runs on Node 24 from the `Dockerfile`.

## One-time setup

```bash
gcloud config set project viv-penguin
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
```

Store the MongoDB connection string as a secret (same value as `ATLAS_URI` in your `.env`):

```bash
printf '%s' 'mongodb+srv://...' | gcloud secrets create atlas-uri --data-file=-
```

Let Cloud Run's service account read it:

```bash
PROJECT_NUMBER=$(gcloud projects describe viv-penguin --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding atlas-uri \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role=roles/secretmanager.secretAccessor
```

MongoDB Atlas: Cloud Run doesn't have a fixed outgoing IP, so Atlas → Network Access
must allow `0.0.0.0/0` (App Engine most likely needed this already).

## Deploy (and every redeploy)

```bash
gcloud run deploy viv-penguin-backend --source . --region us-central1 \
  --allow-unauthenticated --set-secrets ATLAS_URI=atlas-uri:latest
```

It prints the service URL (`https://viv-penguin-backend-....run.app`). Check `<URL>/healthz` returns `ok`.

## Point the frontend at it

In the `viv-penguin` repo, build with the new URL and redeploy the frontend:

```bash
REACT_APP_API_URL=https://viv-penguin-backend-....run.app npm run build
```

## Retire App Engine

Once the frontend is on the new URL and working, stop the old App Engine app
(Console → App Engine → Settings → Disable application) so it stops billing.

## API

- `GET /count`, `POST /count` — total thoughts
- `GET /thoughts?limit=50&before=<_id>` — newest-first, one page at a time (max 200 per page)
- `POST /thoughts` `{ "name": "..." }`
- `GET /people?q=<search>` — everyone who has thought about Viv, with totals
- `GET /healthz`
