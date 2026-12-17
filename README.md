# Hina by Abiha

A premium, mobile-first portfolio and booking request app for a mehndi artist. The full supplied product brief is preserved at [`docs/BRIEF.md`](docs/BRIEF.md). The project uses Next.js App Router, TypeScript, Tailwind CSS, Supabase (Postgres/Auth/Storage), Framer Motion, Zod, Cloudflare Turnstile, CallMeBot and Resend.

## Local setup

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` and fill in the Supabase values. Keep the service role key server-only.
3. From this folder run `npm install`, then `npm run dev`.
4. Visit `http://localhost:3000`; `npm run build`, `npm run typecheck` and `npm test` are available for QA.

Without Supabase credentials, public pages render from safe seed-matching defaults. Saving inquiries and signing in need a configured Supabase project.

## Supabase setup

1. Create a free Supabase project and choose a region near the artist's clients.
2. In **Project Settings → API**, copy the Project URL and publishable key into `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, and the secret key into `SUPABASE_SECRET_KEY`. The app also accepts the older `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` names. The publishable key is intended for browser use; the secret key must remain server-only and must never be shared.
3. In **SQL Editor**, run `supabase/migrations/001_initial.sql`, followed by `supabase/seed.sql`.
4. In **Authentication → Users**, create the single owner account with `hinabyabiha@gmail.com` and a strong password. Under **Authentication → Providers → Email**, turn off public sign-ups. Set `ADMIN_EMAIL` to the same exact address.
5. The migration creates public `designs` and private `inquiry-refs` buckets. Confirm both are listed under Storage. Admin uploads and customer reference uploads go through server routes; the reference bucket is private.
6. Add your local environment values to `.env.local`; restart the development server after changing them.

The migration is a first-run schema and is not idempotent for policies. If you need to re-run it, use a fresh Supabase project or drop the created policies/tables first. Review RLS and storage policies in a non-production project before taking real customer requests.

## Spam protection

Create a free Cloudflare Turnstile widget. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` together. If the secret is configured, the server verifies the token before accepting a request. The form also includes a hidden honeypot. Set a long random `IP_HASH_SECRET` so IP hashes cannot be guessed; raw IPs are not stored. The current hourly limiter lives in process memory, so it is not shared between serverless instances.

## Notifications

### WhatsApp alerts with CallMeBot

1. Save the CallMeBot contact from its activation instructions to the phone that should receive owner alerts.
2. From that WhatsApp number send `I allow callmebot to send me messages`.
3. CallMeBot replies with an API key. Set `CALLMEBOT_PHONE` to the activated number in international digits (for example `923431154881`) and set `CALLMEBOT_API_KEY` to the returned key.
4. The alert destination is independent of the public WhatsApp number, which is editable in Profile & Site Settings.

### Owner email with Resend

1. Create a Resend account and an API key.
2. Set `RESEND_API_KEY`. Set `NOTIFY_EMAIL` as a fallback; the preferred recipient is the editable notification email in site settings.
3. By default, messages use `onboarding@resend.dev`. Resend only allows delivery to the account owner's address until a sending domain is verified.
4. Add and verify a domain in Resend to use `FROM_EMAIL`. Customer confirmation also requires the admin toggle and `CUSTOMER_CONFIRMATION_EMAIL=true`.
5. The brief estimates the free plan at about 100 emails/day and 3,000/month. Confirm the current plan/limits in Resend before relying on them.

Notifications are attempted independently after the inquiry is stored. Failures are logged and recorded on the inquiry; an email failure does not undo the saved inquiry. The admin's test buttons report integration results.

## Deployment

### Vercel

Import the Git repository, add the variables from `.env.example` in project settings, set `NEXT_PUBLIC_SITE_URL` to the final HTTPS URL, and deploy. Add the same URL to Supabase Auth redirect settings and the Turnstile widget.

### Netlify

Import the repository and use Netlify's Next.js runtime/plugin. Add the same environment variables and final site URL. Confirm the selected adapter supports the current Next.js version before launch; no Vercel-only runtime APIs are used by the app.

For a custom domain, connect it in the hosting provider, follow its DNS instructions, then update `NEXT_PUBLIC_SITE_URL`, Supabase redirect URLs and Turnstile hostnames.

## Owner panel guide

- **Overview:** new request count, confirmed bookings this week, design count, and recent inquiries.
- **Designs:** add/edit/delete draft or published designs with a title, optional slug (generated from the title), full description, category, cover image and featured status. The short card description is generated from the full description. Images are compressed before upload. Use **Images** on a design to add, remove and reorder photographs. The designs manager shows total storage used in the public `designs` bucket.
- **Inquiries:** inspect submitted details and signed private reference images, search by name/phone, filter by status/type/package/date range, export CSV, update status, add private notes, set a quote, mark read and delete. The notification row shows each channel's status and **Retry unsent alerts** retries channels that have not succeeded.
- **Packages:** create/edit/delete all public package fields, set visibility/home feature, price, duration, badge and included items. Use **Manage add-ons** for add-ons. Change sort order using the sort-order number; drag reorder and live preview are not included.
- **Availability:** use the calendar to review confirmed appointments and blocked dates. Select a day to see appointment details. Add or remove blocked dates and private reasons below the calendar; the public form checks blocked days and minimum notice.
- **Categories, Testimonials, FAQs:** manage records and public visibility. Seeded testimonials are hidden placeholders; keep them hidden until replaced with a real review and permission.
- **Profile & Site Settings:** edit brand and hero text, logo, about and artist photo, phone/email/social links, service areas/hours, currency, booking status and notice period, notification toggles, SEO defaults and policy. Use the sticky save area and **View live site**. Password changes are on this page; forgotten passwords can be recovered at `/admin/forgot-password`.

## Keep-alive

`.github/workflows/keep-alive.yml` calls `/api/health` every three days. Add a GitHub Actions secret called `SITE_URL`, containing the deployed origin. The route checks the settings table with a trivial query.

## Included pages and endpoints

Public: `/`, `/gallery`, `/gallery/[slug]`, `/packages`, `/book`, `/privacy`, `/terms`.
Admin: `/admin/login`, `/admin/forgot-password`, `/admin/reset-password`, `/admin`, `/admin/settings`, inquiry management, and resource management routes.
API: `/api/inquiries`, `/api/inquiries/upload`, `/api/availability`, `/api/admin/*`, `/api/health`, sitemap and robots metadata routes.

## Remaining work before production

See [`PROGRESS.md`](PROGRESS.md) and [`docs/DELIVERY-CHECKLIST.md`](docs/DELIVERY-CHECKLIST.md). The current source passes production build, TypeScript, lint and the unit/integration tests. `npm audit` reported zero vulnerabilities after the Vitest and Zod upgrades. Before launch, connect Supabase and the notification providers, verify RLS/storage behavior and email delivery, and test the responsive flows on a real phone. Request rate limits are currently process-local, so use a shared store before running multiple server instances. No real customer testimonials or artist photographs are included; update sample package prices and starter content before publishing.




