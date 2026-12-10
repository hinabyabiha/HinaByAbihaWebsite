# Delivery checklist

## Implemented in this workspace

- [x] Next.js App Router / TypeScript foundation and warm responsive visual system.
- [x] Full brief copied to `docs/BRIEF.md`; progress log and setup documentation.
- [x] Public home, gallery index/detail, packages, booking, privacy, terms, metadata routes, error/loading/404 states.
- [x] Supabase SQL schema, RLS policies, storage buckets and starter seed data; hidden sample testimonials and draft design placeholders.
- [x] Single-owner email checks in the Next.js 16 Proxy and admin APIs, Supabase login, forgot/reset password flows, settings password change.
- [x] Cached settings helper and editor for brand, hero, artist, contact/social, hours/areas, booking policy, notifications and SEO fields.
- [x] Owner CRUD for designs (cover image), packages/add-ons, categories, testimonials, FAQs and blocked dates.
- [x] Inquiry form validation, honeypot, optional Turnstile, hashed IP, private reference uploads, blocked-date/minimum-notice checks, notifications and admin inquiry search/status/notes/CSV.
- [x] Notification retry for unsent owner WhatsApp/email alerts; status is persisted per channel.
- [x] Confirmed appointment and blocked-date calendar in the admin availability section.
- [x] Design bucket storage usage indicator in the designs manager.
- [x] Owner notification test endpoint and independent WhatsApp/email/customer-confirmation toggles.
- [x] Keep-alive workflow and health route.
- [x] Security response headers, settings fallback tests, schema tests and inquiry API notification-isolation integration test.
- [x] Dependency audit clean (0 findings); upgraded Vitest and Zod to patched releases.
- [x] `npm run typecheck`, `npm test`, `npm run lint`, and `npm run build` complete successfully.

## Incomplete or awaiting environment

- [ ] Verify design storage enumeration and deletion against live Supabase Storage.
- [ ] Add inquiry archive and per-inquiry detail routing.
- [ ] Configure and test Supabase, CallMeBot, Resend, Turnstile and production deployment.
- [ ] Verify mobile at 360px, keyboard/screen reader access, Lighthouse, email deliverability, RLS and storage rules.
- [x] Uploaded logo is used for the favicon route and header/footer wordmark.\n- [ ] Complete optional hero image/ornament choices, per-day hours and language toggle.

The source checks pass locally. External account setup, live RLS/storage verification, production delivery, and hands-on browser/device review still require the owner's environment and credentials. Do not use the starter package prices as final customer prices.






