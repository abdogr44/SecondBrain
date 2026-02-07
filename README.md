# Second Brain (Vercel + Supabase)

A lightweight Capture → Sort → Store service designed for Vercel deployments and Supabase storage.

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

3. Apply the Supabase schema in `supabase/0001_init.sql`.

4. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000` to submit a note and see the routing result.

## API

`POST /api/capture`

```json
{
  "content": "Met with Dana about the onboarding milestone.",
  "source": "meeting",
  "metadata": { "priority": "high" }
}
```

Response example:

```json
{
  "id": "uuid",
  "category": "People",
  "confidence": 0.72,
  "needsReview": false,
  "message": "Captured and routed successfully."
}
```

## Deployment notes

- Use Vercel environment variables for `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- Replace `classifyContent` in `lib/classify.ts` with an LLM call when ready.
