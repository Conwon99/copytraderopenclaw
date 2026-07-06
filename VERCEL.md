# Deploying the Dashboard to Vercel Postgres

This dashboard is designed to be deployed to Vercel and backed by **Vercel Postgres**.

## 1) Create a new repo (recommended)
This folder should be its own repo:
`dashboard/polymarket-copytrader-dashboard`

## 2) Create the Vercel project
- Import the repo into Vercel
- Framework: Next.js
- Root directory: `.`

## 3) Add Vercel Postgres
- In Vercel project → Storage → Create → Postgres
- Link it to the project

Vercel will add env vars like:
- `POSTGRES_URL`
- `POSTGRES_PRISMA_URL`
- `POSTGRES_URL_NON_POOLING`

## 4) Set dashboard env vars
Set **DATABASE_URL** (Prisma expects it):
- `DATABASE_URL=$POSTGRES_PRISMA_URL`

Set ingest secret:
- `INGEST_TOKEN=...` (generate a random string)

Optional:
- `PUBLIC_READ_ONLY=0` (recommended)
- `NEXT_PUBLIC_BASE_URL=https://<your-app>.vercel.app`

## 5) Run migrations on Vercel
From your local machine (or Vercel build step), run:

```bash
npx prisma migrate deploy
```

(Locally you need `DATABASE_URL` set to the same Postgres URL.)

## 6) Point the skill at the dashboard
In the OpenClaw workspace `.env`:
- `DASHBOARD_BASE_URL=https://<your-app>.vercel.app`
- `DASHBOARD_INGEST_TOKEN=...`

Then push a snapshot:
```bash
npm run dashboard:push
```

## Security
- Keep `INGEST_TOKEN` secret.
- Do not enable `PUBLIC_READ_ONLY=1` in production.
