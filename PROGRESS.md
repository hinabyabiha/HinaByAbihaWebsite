# Hina by Abiha - project progress

## Summary
Premium public portfolio, package catalogue, booking and quote form, and single-owner admin for Hina by Abiha.
Stack: Next.js 16 App Router, TypeScript, Tailwind CSS, Supabase, Framer Motion, React Hook Form, Zod, Turnstile, CallMeBot and Resend.

## Build order
- [x] 1. Project setup, design system and settings helper
- [~] 2. Database, RLS and storage (SQL source is ready; live policy audit remains)
- [x] 3. Admin authentication and owner checks
- [~] 4. Admin Profile & Site Settings (main settings implemented; some optional settings remain)
- [~] 5. Admin designs CRUD and uploads (storage meter added; live cleanup verification remains)
- [~] 6. Admin Packages and public /packages (CRUD works; drag-sort/live preview remain)
- [x] 7. Public gallery and design pages
- [~] 8. Booking form and notifications (validation, upload and retry shipped; shared rate limit remains)
- [~] 9. Admin inquiries and availability (status workflow, date/type/package filters, calendar and retry shipped; archive/detail remain)
- [~] 10. Landing page polish and animations (core visual work shipped; device QA remains)
- [~] 11. SEO, performance and accessibility (metadata, sitemap, optimized images and headers; Lighthouse/device review remains)
- [~] 12. README and final QA (docs updated; live integration and mobile checks remain)

## Current step
Final QA and handoff preparation. Production build, TypeScript, lint, tests and npm audit have been run after the dependency and feature updates.

## Next steps
1. Owner connects Supabase, Turnstile, CallMeBot and Resend credentials and follows the README setup.
2. Verify RLS/storage behavior and design-object cleanup against a fresh Supabase project.
3. Test booking, notification retry, admin calendar and image uploads on desktop and 360px mobile.
4. Add inquiry archive and per-inquiry detail routing if those workflows are needed.
5. Replace sample package prices/designs and add real artist images/reviews before launch.

## Decisions made
- English-first release; no Urdu translations/RTL toggle yet.
- Uses system font stacks so production builds do not require a network font download.
- Generic resource CRUD is used for packages, add-ons, designs, categories, FAQs, testimonials and blocked dates. Sorting uses a number field; drag-and-drop and live preview are not implemented.
- Public catalog/settings reads use server-side helpers. Service-role access stays server-side.
- IP throttling uses process memory; it must move to a shared store before multi-instance production deployment.
- Sample prices are placeholders, designs start as drafts, and sample testimonials remain hidden.

## Known issues / TODO
- Live Supabase RLS/Storage audit, notification deliverability, deployment smoke test, 360px and accessibility/Lighthouse review need real credentials/devices.
- Inquiry archive and a separate per-inquiry route are not implemented; expanded filtering is available in the inquiry manager.
- Packages do not have drag reorder or live card preview. Optional language toggle, per-day working hours and hero ornament/image selector are not implemented.
- Storage meter enumerates the public `designs` bucket; verify its accuracy and delete cleanup on a real project.
- Git metadata is read-only in this workspace; commits cannot be created here.
- `npm run lint` passes with no warnings.
- GitHub keep-alive requires the `SITE_URL` Actions secret.

## Files created or updated
- `docs/BRIEF.md`: original project brief.
- `PROGRESS.md`, `README.md`, `docs/DELIVERY-CHECKLIST.md`: handoff/setup/progress.
- `src/lib/settings-defaults.ts`, `src/lib/settings.ts`: typed defaults, fallback merging and cached settings.
- `src/app/api/inquiries/*`: validated intake, rate limiting, private references and best-effort notifications.
- `src/app/api/admin/*`: owner-gated settings, CRUD, uploads, notification retries and storage usage.
- `src/components/availability-calendar.tsx`, `inquiry-manager.tsx`, `crud-manager.tsx`: owner workflow UI.
- `src/app/gallery/*`, `src/app/packages/page.tsx`, `src/app/page.tsx`: public experience.
- `supabase/migrations/001_initial.sql`, `supabase/seed.sql`: schema, RLS and seed content.
- `src/app/api/inquiries/route.test.ts`, `src/lib/__tests__/*`, `vitest.config.mts`: route/schema/settings/notification tests.
- `proxy.ts`: Next.js 16 owner-route gate.

## How to run
- Install cleanly: `npm ci`
- Development: `npm run dev`
- Build: `npm run build`
- Type check: `npm run typecheck`
- Lint: `npm run lint`
- Tests: `npm test`
- Required env: Supabase URL/anon/service-role keys, `ADMIN_EMAIL`, `NEXT_PUBLIC_SITE_URL`. Optional integrations: Turnstile keys, CallMeBot phone/key, Resend key and sender; see `.env.example`.

## Verification
- `npm run typecheck`: passed.
- `npm test`: passed, 8 tests in 4 files.
- `npm run lint`: passed with no warnings.
- `npm run build`: passed.
- `npm audit`: 0 vulnerabilities after Vitest 5.1.2 and Zod 4.6.7 upgrades.

## Last updated
2026-12-10 21:05 Asia/Karachi




