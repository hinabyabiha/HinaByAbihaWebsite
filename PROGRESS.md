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
Admin reliability and final QA. Added a server-side owner guard to every private admin page in addition to Proxy. Diagnosed the live admin table denials as missing PostgreSQL grants and added a follow-up migration. Increased public and admin text sizes, replaced public decorative text glyphs with icons, added a second-layer image fallback for homepage design cards, and aligned the three featured cards vertically.

## Next steps
1. Run `supabase/migrations/002_table_privileges.sql` in the connected Supabase SQL Editor to grant the needed table access.
2. Restart the dev server, log in with the owner account, and verify admin tabs and saves.
3. Test booking, notification retry, admin calendar and image uploads on desktop and 360px mobile.
4. Finish the live RLS/storage audit and verify design-image cleanup.
5. Replace sample package prices/designs and add real artist images/reviews before launch.

## Decisions made
- English-first release; no Urdu translations/RTL toggle yet.
- Uses system font stacks so production builds do not require a network font download.
- Generic resource CRUD is used for packages, add-ons, designs, categories, FAQs, testimonials and blocked dates. Sorting uses a number field; drag-and-drop and live preview are not implemented.
- Public catalog/settings reads use server-side helpers. Service-role access stays server-side.
- Supabase's current `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` names are supported alongside the legacy names. Only URL/publishable values are exposed to the browser bundle.
- The `unsafe-eval` CSP source is added only in development for React/Next debugging; production CSP stays without it.
- Design form no longer asks for short description, tags, manual sort order or slug. Design and category slugs are generated from their title/name on the server, with a suffix when needed to keep links unique. The design card summary is derived from its full description.
- Public fallback design cards layer a known working image behind each thumbnail so a missing/broken thumbnail does not leave a blank card.
- Homepage featured design cards no longer stagger the center card downward.
- Text sizes were raised across public and admin interfaces; ornamental marks use Lucide SVG icons instead of text glyphs.
- IP throttling uses process memory; it must move to a shared store before multi-instance production deployment.
- Sample prices are placeholders, designs start as drafts, and sample testimonials remain hidden.

## Known issues / TODO
- The configured Supabase project is reachable and its tables exist, but read-only checks receive PostgreSQL `42501 permission denied` on all sampled tables. Run `supabase/migrations/002_table_privileges.sql`; this workspace has no SQL execution/database-password access to apply it remotely.
- Live Supabase RLS/Storage audit, notification deliverability, deployment smoke test, 360px and accessibility/Lighthouse review need real credentials/devices.
- Inquiry archive and a separate per-inquiry route are not implemented; expanded filtering is available in the inquiry manager.
- Packages do not have drag reorder or live card preview. Optional language toggle, per-day working hours and hero ornament/image selector are not implemented.
- Storage meter enumerates the public `designs` bucket; verify its accuracy and delete cleanup on a real project.
- Git metadata is read-only in this workspace; commits cannot be created here.
- CallMeBot credentials are absent from the current `.env`; WhatsApp alerts need the activation/API key before they can send. This does not block bookings from being stored once the schema is installed.
- GitHub keep-alive requires the `SITE_URL` Actions secret.

## Files created or updated
- `docs/BRIEF.md`: original project brief.
- `PROGRESS.md`, `README.md`, `docs/DELIVERY-CHECKLIST.md`: handoff/setup/progress.
- `src/lib/settings-defaults.ts`, `src/lib/settings.ts`: typed defaults, fallback merging and cached settings.
- `src/lib/require-admin.ts`: server-side owner guard for admin pages.
- `src/lib/supabase-env.ts`, `next.config.ts`: current/legacy Supabase key mapping and dev-only React eval CSP allowance.
- `src/lib/slug.ts`: normalized URL slug generation for design and category records.
- `src/app/api/inquiries/*`: validated intake, rate limiting, private references and best-effort notifications.
- `src/app/api/admin/*`: owner-gated settings, CRUD, uploads, notification retries and storage usage.
- `src/components/availability-calendar.tsx`, `inquiry-manager.tsx`, `crud-manager.tsx`: owner workflow UI.
- `src/app/gallery/*`, `src/app/packages/page.tsx`, `src/app/page.tsx`: public experience.
- `supabase/migrations/001_initial.sql`, `supabase/seed.sql`: schema, RLS and seed content.
- `supabase/migrations/002_table_privileges.sql`: idempotent table grants for the already-created schema.
- `src/app/api/inquiries/route.test.ts`, `src/lib/__tests__/*`, `vitest.config.mts`: route/schema/settings/notification tests.
- `proxy.ts`: Next.js 16 owner-route gate.

## How to run
- Install cleanly: `npm ci`
- Development: `npm run dev`
- Build: `npm run build`
- Type check: `npm run typecheck`
- Lint: `npm run lint`
- Tests: `npm test`
- Required env: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (or legacy equivalents), `ADMIN_EMAIL`, `NEXT_PUBLIC_SITE_URL`. Optional integrations: Turnstile keys, CallMeBot phone/key, Resend key and sender; see `.env.example`.

## Verification
- `npm run typecheck`: passed after the typography, icon and image fallback changes.
- `npm test`: passed, 8 tests in 4 files.
- `npm run lint`: passed with no warnings after JSX apostrophe fixes.
- `npm run build`: passed after the typography, icon and image fallback changes; sandboxed build logged outbound Supabase `EACCES` fetch warnings while rendering fallback content.
- Read-only Supabase queries reached the configured project and returned `42501` for all sampled tables, confirming the missing-grants issue.
- Public landing-page mojibake sequences were repaired; a source scan found no remaining mojibake marker codepoints.
- Production route smoke check for `/admin` without a session emitted a redirect to `/admin/login`.
- `npm audit`: 0 vulnerabilities after Vitest 5.1.2 and Zod 4.6.7 upgrades.

## Last updated
2026-12-17 22:14 Asia/Karachi




