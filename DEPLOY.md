# Deploying to Cloud Run

Replaces the old App Engine deploy (`app.yaml`, Node 16, which is end-of-life).
The service runs on Node 24 from the `Dockerfile`. Everything below is done in
the browser at https://console.cloud.google.com with the `viv-penguin` project selected.

## 1. Store the database password

**Security → Secret Manager** (enable the API if asked) → **Create secret**
- Name: `atlas-uri`
- Secret value: your MongoDB Atlas connection string (the one with the new password)

MongoDB Atlas → **Network Access** must allow `0.0.0.0/0`: Cloud Run has no fixed
outgoing IP. (App Engine most likely needed this already.)

## 2. Create the Cloud Run service (also sets up auto-deploy)

This deploys from the `master` branch, so merge this branch into `master` first.
The live site is unaffected: it keeps using App Engine until step 4.

**Cloud Run → Deploy container → Service** (enable APIs if asked):

1. Choose **Continuously deploy from a repository** → **Set up with Cloud Build**
   - Provider GitHub → authenticate → repository `keithlwill/viv-penguin-backend`
   - Branch `^master$`, build type **Dockerfile**, source location `/Dockerfile`
2. Service name `viv-penguin-backend`, region `us-central1`
3. Authentication: **Allow public access** (the website calls it directly)
4. Billing **Request-based**, minimum instances `0`
5. Open **Containers, Volumes, Networking, Security** → **Variables & Secrets**
   - Environment variable: `ALLOWED_ORIGINS` = `https://vivpenguin.com,https://www.vivpenguin.com`
   - **Reference a secret**: name `ATLAS_URI`, secret `atlas-uri`, version `latest`,
     exposed as an environment variable. If it warns the service account lacks
     access, click **Grant**.
6. **Create**

The first build takes a few minutes. Then open the URL at the top of the service
page followed by `/healthz`; it should say `ok`. Every later merge to `master`
redeploys automatically (watch under **Cloud Build → History**).

## 3. Point the website at it

Netlify → the site → **Site configuration → Environment variables** →
`REACT_APP_API_URL` = the Cloud Run URL (no trailing slash). Then merge the
frontend's `cloud-run-migration` branch into `main` so Netlify rebuilds.

## 4. Retire App Engine

Once vivpenguin.com works (click, Load more, people search):
**App Engine → Settings → Disable application**, so it stops billing.

## Changing settings later

Cloud Run → `viv-penguin-backend` → **Edit & deploy new revision** →
Variables & Secrets. To use a new database password: Secret Manager →
`atlas-uri` → **New version**, then deploy a new revision.

## Command-line alternative

If you prefer the terminal (or Cloud Shell, the `>_` button in the console):

```bash
gcloud run deploy viv-penguin-backend --source . --region us-central1 \
  --allow-unauthenticated --set-secrets ATLAS_URI=atlas-uri:latest \
  --set-env-vars ALLOWED_ORIGINS=https://vivpenguin.com,https://www.vivpenguin.com
```

`cloudbuild.yaml` is for a hand-made Cloud Build trigger with that setup; the
console's continuous deployment (step 2) doesn't need it.

## API

- `GET /count` — total thoughts (the number of saved thoughts)
- `POST /count` — no longer adds anything; kept so old frontends don't break
- `GET /thoughts?limit=50&before=<_id>` — newest-first, one page at a time (max 200 per page)
- `POST /thoughts` `{ "name": "..." }` — at most one per second per visitor (429 otherwise)
- `GET /people?q=<search>` — everyone who has thought about Viv, with totals;
  names match ignoring capitals and spaces
- `GET /healthz`
