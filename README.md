# Almeidada 

Small Pokemon-inspired bachelor party tracker built with Next.js for Vercel.

## Local development

1. Install dependencies:

```bash
npm install
```

2. Optional: connect Redis by copying `.env.example` to `.env.local` and filling:

```bash
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

3. Start the app:

```bash
npm run dev
```

If Redis is not configured, local development uses `data/badges.local.json` for persistence.

## Vercel deployment

1. Push this folder to GitHub or import it directly into Vercel.
2. In Vercel Marketplace, add an Upstash Redis integration.
3. Confirm `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are present in the project environment variables.
4. Deploy.

The public badge state is exposed through:

- `GET /api/badges`
- `POST /api/badges/toggle`

The deployed site is intentionally open: everyone can view progress and toggle badges during the party.
