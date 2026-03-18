# Linkfolio

Linkfolio is a Next.js + Supabase SaaS MVP for publishing a personal portfolio and resume site in minutes.

## Stack

- Next.js App Router
- Tailwind CSS
- Supabase Auth
- Supabase Postgres
- Supabase Storage
- Paddle Billing
- Puppeteer for resume PDF generation
- Vercel-ready deployment

## Features

- Email/password authentication with Supabase Auth
- Dashboard with profile editor, project manager, and settings
- Public portfolio pages at `/{username}`
- Root-domain portfolio rendering for connected custom domains
- Three portfolio templates: minimal, developer, designer
- Resume PDF route at `/{username}/resume`
- Custom domain + analytics settings for Pro accounts
- Free vs Pro gating synced from Paddle subscription webhooks
- Built-in growth loop footer linking back to Linkfolio

## Folder structure

```text
app/
  (auth)/
  [username]/
  api/
  dashboard/
components/
  auth/
  dashboard/
  portfolio/
  shared/
lib/
  supabase/
  templates/
supabase/
  schema.sql
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_PADDLE_ENV=sandbox
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=test_or_live_client_side_token
NEXT_PUBLIC_PADDLE_PRO_PRICE_ID=pri_your_monthly_pro_price
NEXT_PUBLIC_LEGAL_BUSINESS_NAME=Linkfolio
NEXT_PUBLIC_SUPPORT_EMAIL=support@your-domain.com
NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE=March 17, 2026
PADDLE_API_KEY=pdl_sdbx_or_live_apikey
PADDLE_WEBHOOK_SECRET=your_notification_endpoint_secret
PUPPETEER_EXECUTABLE_PATH=
```

Notes:

- `SUPABASE_SERVICE_ROLE_KEY` is used server-side for public portfolio lookups while keeping table RLS strict.
- Paddle uses the client-side token in the browser and the API key + webhook secret on the server.
- For `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`, use the token value itself, not the client token entity ID.
- Set `NEXT_PUBLIC_LEGAL_BUSINESS_NAME` and `NEXT_PUBLIC_SUPPORT_EMAIL` before submitting your site for Paddle website verification.
- `PUPPETEER_EXECUTABLE_PATH` is optional for local environments that do not use bundled Chromium.

## Supabase setup

1. Create a new Supabase project.
2. In the Supabase SQL editor, run `supabase/schema.sql`.
3. In Authentication settings:
   - Enable Email provider.
   - Add `http://localhost:3000/auth/callback` as a redirect URL for local development.
   - Add your production URL, for example `https://your-domain.com/auth/callback`, before deploying.
4. Confirm the `avatars` and `projects` storage buckets exist. The SQL file inserts them automatically.
5. Add the environment variables from `.env.local`.

## Paddle setup

1. Create a Paddle account and use `sandbox` first.
2. Create a recurring monthly product price for Pro.
3. Create:
   - an API key
   - a client-side token
   - a webhook destination
4. Point the webhook destination to:
   - local: `http://localhost:3000/api/paddle/webhook`
   - production: `https://your-domain.com/api/paddle/webhook`
5. Subscribe the webhook to these events:
   - `subscription.created`
   - `subscription.updated`
   - `subscription.activated`
   - `subscription.canceled`
   - `subscription.paused`
   - `subscription.resumed`
   - `subscription.past_due`
6. Copy the Paddle values into `.env.local`.
7. Optional: set `/pay` as your default Paddle payment link for hosted handoff pages.

Billing flow:

- The dashboard opens Paddle checkout with the Pro price ID.
- Paddle sends subscription events to `/api/paddle/webhook`.
- The webhook updates `public.users.plan` and the related Paddle subscription fields.
- The dashboard opens the Paddle customer portal via `/api/billing/portal`.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Quality checks:

```bash
npm run typecheck
npm run test
npm run check
npm run release:check
```

`npm run release:check` is a launch preflight. It fails if the app is still pointed at `localhost`, if Paddle is still in `sandbox`, or if required billing keys still use placeholder values.

## Vercel deployment

1. Push this project to GitHub.
2. Import the repo into Vercel.
3. Add the same environment variables from `.env.local`.
4. Set `NEXT_PUBLIC_SITE_URL` to your production URL, for example `https://linkfolio.app`.
5. Add the Paddle production webhook URL and production credentials.
6. Deploy.

Launch checklist:

1. Switch `NEXT_PUBLIC_PADDLE_ENV` to `live` in production.
2. Set `NEXT_PUBLIC_SITE_URL` to your real `https://` domain in production.
3. Add the live Paddle API key, client token, price ID, and webhook secret.
4. Confirm the Paddle production webhook points to `https://your-domain.com/api/paddle/webhook`.
5. Run `npm run release:check`.
6. Complete one real purchase and confirm the user upgrades to `plan = pro`.

The PDF route is configured for the Node.js runtime and sets `maxDuration = 60` for serverless execution.

## Pricing and plan behavior

- Free plan:
  - Subdomain portfolio at `/{username}`
  - Up to 3 projects
- Pro plan:
  - Custom domain support at the root host after the domain is connected to the deployment
  - Unlimited projects
  - Resume PDF download
  - Google tag / Plausible analytics hooks
  - Billing managed through Paddle customer portal

## Notes

- Public portfolio rendering uses the service role server-side, so anonymous users do not need direct table access.
- The app auto-creates `public.users` and `public.profiles` rows the first time an authenticated user reaches the dashboard.
- Billing sync depends on Paddle webhooks reaching `/api/paddle/webhook`.
- Resume PDFs are intentionally simple because the app only captures profile and project data in this MVP.
