You are a senior full-stack engineer and award-level web designer. Build a complete, production-ready website for a professional mehndi (henna) artist. Read the whole brief before writing code. Ask me nothing unless something is truly blocking; make sensible choices and document them in the README.

=====================
1. PROJECT OVERVIEW
=====================
Brand name: Hina by Abiha  (artist: Abiha)
Tagline: Handcrafted mehndi for your most beautiful moments
Purpose: showcase mehndi design work, present packages, and let visitors request a quote or book an appointment.
Two sides in ONE app:
  A) Public site (no accounts for visitors, ever)
  B) Private admin panel at /admin (exactly ONE admin account: the owner)

Owner details (use as the SEED values in the site_settings table; the owner can change ALL of them later from the admin panel, see section 5.8):
 - WhatsApp number: 923431154881 (international format, no + or spaces)
 - Notification email: hinabyabiha@gmail.com
 - Admin login email: hinabyabiha@gmail.com
 - Instagram: @hinabyabiha
 - Service areas: Sahiwal, Harappa and surrounding areas
 - Years of experience: 2
 - Currency: PKR
 - Working hours: 10:00 AM to 8:00 PM daily. Online requests and bookings are accepted 24/7 through the website; replies happen during working hours.
 - About text (seed value, keep the voice warm and personal, first person):
   "Hi, I'm Abiha, the hands and heart behind Hina by Abiha. Mehndi has always been more than a design for me. It's the excitement before a wedding, the laughter at an Eid night, the little moment when someone looks at their hands and smiles. Over the past two years I have been creating each design by hand, with close attention to detail, clean lines and patterns that feel personal to you. From delicate minimal designs to full bridal sets, I would love to be part of your special day. Send me a request and let's create something beautiful together."

IMPORTANT: Nothing about the owner or brand (name, tagline, phone, email, social links, hours, areas, experience, About text, hero text) may be hardcoded in components. All of it must be read from site_settings (see 5.8 and 6) so that one edit in admin updates the entire website.

=====================
2. TECH STACK (all free tier, do not use paid services)
=====================
- Next.js (latest, App Router) + TypeScript + Tailwind CSS
- Supabase: Postgres database, Auth (admin only), Storage (images)
- Framer Motion for animation (GSAP allowed for the hero only)
- react-hook-form + zod for validation (same zod schemas on client and server)
- Cloudflare Turnstile + honeypot field for spam protection
- Notifications on every new inquiry (two required channels, both free):
    (1) WhatsApp message to the owner via CallMeBot HTTP API
    (2) Email to the owner via Resend (free tier)
  Plus one optional, env-driven channel: a confirmation email to the customer (only if they entered an email and a verified sending domain is configured).
  NO Telegram anywhere. Each channel must fail gracefully: if one fails, the inquiry must STILL be saved, the other channels must still run, and the failure must be logged.
- Deployment: Vercel (and make it deployable on Netlify too, no vendor-specific hacks)
- Keep-alive: add a GitHub Actions scheduled workflow (every 3 days) that hits a /api/health route which does a trivial DB query, so the free Supabase project doesn't pause.
- Cache strategy: public pages are statically rendered/ISR with cache tags (e.g. "settings", "designs", "packages", "faqs", "testimonials"). Every admin save calls revalidateTag/revalidatePath so changes appear on the live site within seconds.

=====================
3. PUBLIC SITE: PAGES & FEATURES
=====================
Single-page-feel landing with smooth section navigation, plus dedicated routes:

/ (Home)
 - Hero: striking, memorable. Headline + subline + two CTAs ("Book Now", "View Portfolio"). Text comes from site_settings.
 - Featured work strip (designs marked "featured" by admin)
 - Categories teaser (Bridal, Arabic, Indo-Pak, Minimal, Party/Eid, Kids, etc., admin-managed)
 - How it works (3-4 steps: Choose design > Send request > Confirm > Get henna'd)
 - Packages teaser (3 highlighted packages from the packages table + "See all packages" link to /packages)
 - About Abiha (photo, story, years of experience, all from settings)
 - Testimonials (admin-managed; section is hidden automatically if there are no visible testimonials)
 - FAQ (accordion, admin-editable, seeded defaults: aftercare, how long it lasts, travel, advance payment, etc.)
 - Contact / Booking section (shows working hours, service areas, WhatsApp, Instagram, email from settings)
 - Footer: Instagram, WhatsApp, optional TikTok/Facebook, working hours, service areas, copyright (all from settings)

/gallery
 - Grid of all published designs: THUMBNAIL, TITLE, short description on hover/card
 - Filter by category, search by title, "newest first" ordering
 - Pagination or infinite scroll (lazy loaded, skeleton loaders)

/gallery/[slug]
 - Title, description, category, all pictures (carousel + fullscreen lightbox with swipe and keyboard support)
 - "Book this design" button that opens the booking form with this design pre-filled (design title passed in as reference)
 - "Share" button (Web Share API + copy link)
 - Related designs

/packages  (dedicated Packages page)
 - Elegant cards/pricing layout for every visible package, ordered by admin sort order.
 - Each package shows: name, short description, price display (see price types below, formatted with the currency from settings, default PKR), duration (optional), "what's included" checklist, optional badge (e.g. "Most Popular", "Bridal Favourite"), optional image.
 - Price types per package: "Starting from", "Fixed price", or "Contact for quote".
 - Each card has a "Book this package" button that opens the booking form with the package pre-selected, and a "Ask about this package" WhatsApp link with prefilled text.
 - Below the cards: an "Add-ons and extras" list (admin-managed, e.g. travel charge, extra person, full feet) and a note about advance payment/policy (admin-editable text).
 - Optional comparison toggle on desktop if it looks good. Mobile: swipeable cards.
 - Packages with visible=false never appear on the public site.

/book (also available as a modal from CTAs)
 One form with a toggle: "Book an appointment" vs "Get a quote". Fields:
  - Full name (required)
  - Phone number (required, validate format, default country Pakistan +92 but allow international)
  - Email (optional; if provided, the customer gets a confirmation email when that feature is enabled)
  - Request type (Booking / Quote)
  - Occasion (Bridal, Engagement, Eid, Party, Festival, Other)
  - Package (optional dropdown of visible packages; auto-filled when coming from /packages)
  - Preferred date (date picker; disable dates admin has blocked)
  - Event location / area + "Will you travel to me?" vs "I'll come to the artist" (Home service / Studio)
  - Number of people (for group bookings)
  - Hands only / Hands + feet / Full arms / Other
  - Reference design (auto-filled if coming from a design page; otherwise optional dropdown)
  - Reference image upload (optional, max 3 images, 5MB each, compressed client-side)
  - Budget range (optional)
  - Message / notes
  - Consent checkbox (agree to be contacted)
 On submit: validate, check Turnstile, save to DB, send notifications, show a beautiful success state (animated henna-vine checkmark) with a "Chat on WhatsApp now" button (wa.me link with a prefilled message containing their request summary) so the customer can also message directly.
 Rate-limit submissions (e.g. 5 per hour per IP) and add a honeypot.
 Show a small note near the form: "Requests are accepted 24/7. We reply during working hours: {working_hours}."

Global extras:
 - Floating WhatsApp button (wa.me link with prefilled text), hide on /admin
 - Mobile-first. Most visitors come from Instagram on phones. Must be flawless on small screens.
 - Optional language toggle English / Urdu (RTL support for Urdu, Noto Nastaliq Urdu font). Build with i18n structure from the start; if time is short, ship English with the structure ready.
 - SEO: unique title/description per page, Open Graph + Twitter cards (use design thumbnail for design pages), sitemap.xml (include gallery, design and packages pages), robots.txt, JSON-LD (LocalBusiness / Service, built from settings: name, phone, areas, hours, social links), semantic HTML, alt text on all images (admin enters alt text or it falls back to title)
 - Accessibility: WCAG AA contrast, keyboard navigation, focus states, aria labels, respects prefers-reduced-motion (turn off heavy animation)
 - Custom 404 page, loading states, error boundaries
 - Cookie-free by default (no tracking cookies), simple privacy policy page and terms page (template text, brand name/contact pulled from settings)
 - Performance targets: Lighthouse 90+ on mobile. Use next/image, AVIF/WebP, lazy loading, font subsetting with next/font, dynamic imports for heavy components.
 - Header navigation: Home, Gallery, Packages, About, FAQ, Contact, and a prominent "Book Now" button.

=====================
4. DESIGN DIRECTION (very important: this must look premium)
=====================
Mood: luxurious, artistic, warm, feminine, culturally rich but modern. It should feel like a high-end boutique studio, NOT a template.
Palette (CSS variables; adjust slightly if it looks better):
  - Cream / ivory background  #FBF5EC
  - Deep henna brown          #3B1F14
  - Terracotta / rust         #A94E2F
  - Antique gold accent       #C9A24B
  - Deep emerald (sparingly)  #1F4D3F
  - Soft blush                #F3D9CF
Dark mode: optional, only if it looks great; otherwise skip.
Typography: an elegant serif for headings (e.g. Cormorant Garamond or Playfair Display), a clean sans for body (e.g. Inter or DM Sans), optionally a script font for tiny accents only.
Signature motifs: paisley, mandala, vines, jali/arch shapes used as SVG ornaments, section dividers, and image frames (arch-shaped image masks look great).
Create a simple, elegant text-based logo/wordmark for "Hina by Abiha" (serif wordmark with a small henna-leaf/mandala mark) as SVG, and use it in the header, footer, favicon and OG image. Allow the owner to upload a replacement logo in admin settings.

Animation & "wow" (tasteful, never overdone, always performant):
  - Hero: an SVG henna vine/mandala that DRAWS itself on load (stroke-dashoffset animation), slowly blooming, with soft parallax on mouse move (desktop) / gentle float (mobile).
  - A subtle lightweight 3D touch: either a gently rotating layered mandala using CSS 3D transforms, or a tiny lazy-loaded react-three-fiber scene. If using Three.js it MUST be dynamically imported, disabled on low-power/mobile/reduced-motion, and never block the first paint. Prefer the CSS option if in doubt.
  - Scroll-reveal for sections (fade + slight upward motion, staggered children), not on every element.
  - Gallery cards: smooth hover tilt (3D tilt, small angle), image zoom, title slide-up. Shared-element transition from gallery card to design page if feasible.
  - Package cards: gentle lift and gold-border glow on hover; the "Most Popular" card has a subtle shimmer.
  - Marquee strip of design categories or Instagram-style tags between sections.
  - Custom cursor on desktop only (small henna-dot that grows over links), disabled on touch.
  - Page transitions: short and smooth.
  - Buttons: magnetic hover + ripple, nothing gimmicky.
  - Loading screen: very short (under 1.2s) branded animation, skip on repeat visits.
Rules: max 1-2 "hero moments" on the page; everything else subtle. No auto-playing audio. No layout shift. Test at 360px width.

=====================
5. ADMIN PANEL (/admin): single owner account
=====================
Auth:
 - Supabase email+password login at /admin/login. Public sign-ups MUST be disabled. Additionally enforce server-side that only the email in env ADMIN_EMAIL can access admin routes/APIs (defense in depth).
 - Protect all /admin routes with middleware. Session handled securely (httpOnly cookies via @supabase/ssr). Logout button. "Forgot password" via Supabase reset email. "Change password" inside admin.
 - Login rate limiting / lockout messaging.

Admin navigation (mobile: bottom tab bar or slide-out menu; desktop: sidebar):
 Dashboard, Designs, Inquiries, Packages, Availability, Categories, Testimonials, FAQ, Profile & Site Settings

Admin sections:
 1. Dashboard: counts of new inquiries, this week's bookings, total designs, quick actions, recent inquiries list.

 2. Designs (CRUD):
    - Fields: title, slug (auto-generated, editable), short description, long description, category (select/multi), tags, alt text, status (Draft / Published), featured toggle, created date.
    - Thumbnail: choose one of the uploaded images as the thumbnail, or upload a separate one.
    - Multiple images: drag-and-drop upload, multi-select, progress bars, reorder by drag, delete, set cover.
    - Client-side image compression/resizing before upload (max ~1600px long edge, WebP/JPEG quality ~0.8) to save free storage. Show storage-used indicator.
    - Delete design = also delete its images from storage (with confirm dialog).

 3. Inquiries (bookings + quotes):
    - Table + card view (mobile-friendly), newest first
    - Shows ALL submitted info: name, phone (tap-to-call and tap-to-WhatsApp buttons), email (tap-to-email), type, occasion, selected package, date, location, service mode, people count, area covered, reference design (link), reference images, budget, message, submitted time
    - Notification status per channel (WhatsApp sent / email sent / failed) with a "Resend notification" button
    - Status workflow: New > Contacted > Quoted > Confirmed > Completed / Cancelled. Colour-coded badges.
    - Private admin notes per inquiry, quoted price field
    - Filters (status, type, date range, package), search by name/phone, unread/new indicator, sort
    - Export to CSV
    - Delete/archive

 4. Availability: calendar where owner can block dates (fully booked / holiday). Blocked dates are disabled in the public booking form. Confirmed bookings show on the calendar.

 5. Categories: add/rename/reorder/delete.

 6. Testimonials: add/edit/hide (name, text, optional photo, optional rating).

 7. Packages page (/admin/packages): dedicated page to manage everything shown on /packages:
    - Add / edit / delete / duplicate packages.
    - Fields: name, short description, price type (Starting from / Fixed / Contact for quote), price amount (PKR by default, uses the currency from settings), duration (optional text, e.g. "2-3 hours"), "what's included" list (add/remove/reorder line items), badge text (optional, e.g. "Most Popular"), optional image, visible on/off toggle, "show on home page" toggle.
    - Drag-and-drop reorder, with a live preview of how the card will look on the public site.
    - Sub-section "Add-ons and extras": add/remove items with name + price (e.g. travel charge, extra person).
    - Editable "Policy note" text shown under the packages (e.g. advance payment, cancellation).
    - Deleting a package asks for confirmation; old inquiries keep a snapshot of the package name so history is never broken.
    - Saving instantly refreshes the public /packages page and home teaser.

 8. Profile & Site Settings (/admin/settings): ONE page where the owner edits all personal and business info. Anything saved here must be reflected across the whole website (header, footer, hero, about, contact section, floating WhatsApp button, wa.me links, booking form notes, emails, SEO meta, JSON-LD, privacy/terms pages). Organise into clear tabs or collapsible sections, with a sticky "Save changes" bar, unsaved-changes warning, validation, and a "View live site" link.
    Sections and fields:
     a) Brand: business name, tagline, logo upload, favicon (auto from logo), brand short description.
     b) Hero: headline, subline, primary and secondary button text, hero image/ornament choice (optional).
     c) About: About text (multi-line), artist photo upload, artist name, years of experience, optional "highlights" (3 short stats, e.g. "2 years", "Bridal and party", "Home service").
     d) Contact: WhatsApp number (display + wa.me link, validated international format), phone number (if different), contact email, WhatsApp prefilled message template.
     e) Social: Instagram, TikTok, Facebook, YouTube (all optional; empty ones hidden on site).
     f) Business details: service areas (add/remove tags), working hours (per-day or simple text, shown in footer/contact/booking form), "online requests accepted 24/7" note toggle, location/map link (optional), currency symbol/code (default PKR).
     g) Bookings: "Accepting bookings" on/off switch (shows a friendly banner on the public site and disables the form when off), custom "closed" message, advance notice (minimum days ahead), policy note.
     h) Notifications: toggles for WhatsApp alert, owner email alert, customer confirmation email; notification email address. Show a "Send test notification" button for each channel with a clear success/fail result. Show a helper note that the CallMeBot API key and Resend key are stored securely as server environment variables and that the CallMeBot alert number must be the number that was activated with CallMeBot.
     i) SEO: default site title, meta description, social share image (upload), Google Search Console verification code (optional).
     j) Account: change admin password.
    Technical requirements: store in a single-row (or key/value) site_settings table; a typed getSettings() helper cached with the "settings" tag; on save call revalidateTag("settings") so changes show live in seconds; all components consume settings via this helper (no hardcoded business data anywhere); sensible fallbacks if a field is empty.

 Admin UI should be clean, fast, mobile-friendly (the owner will mostly use her phone), and visually consistent with the brand but simpler. Use toasts, confirm dialogs, optimistic updates, and good empty states.

=====================
6. DATABASE (Supabase Postgres). Create SQL migration files
=====================
Tables (add created_at/updated_at, UUID PKs):
 - categories (id, name, slug, sort_order)
 - designs (id, title, slug unique, short_description, description, category_id, tags text[], thumbnail_url, status, is_featured, sort_order)
 - design_images (id, design_id FK cascade, url, storage_path, alt_text, sort_order)
 - packages (id, name, short_description, price_type 'from'|'fixed'|'quote', price numeric nullable, duration text, includes text[], badge text, image_url, is_visible, show_on_home, sort_order)
 - package_addons (id, name, price numeric nullable, price_note text, sort_order, is_visible)
 - inquiries (id, type, name, phone, email, occasion, preferred_date, location, service_mode, people_count, coverage, design_id nullable, design_title_snapshot, package_id nullable, package_name_snapshot, budget, message, reference_images text[], status, admin_notes, quoted_price, is_read, ip_hash, consent, notification_status jsonb {whatsapp, email_owner, email_customer: "sent"|"failed"|"skipped"})
 - blocked_dates (id, date unique, reason)
 - testimonials, faqs
 - site_settings (single row, typed columns or one jsonb, covering every field in section 5.8)
Row Level Security (RLS) ON for every table:
 - Public (anon): SELECT only on published designs, design_images of published designs, categories, visible packages and add-ons, visible testimonials, faqs, PUBLIC fields of site_settings (never secrets), blocked_dates (date only). NO other access.
 - Inquiries: anon can NOT read anything. Inserts go through a server-side API route (service role key, server only) after validation + Turnstile + rate limit.
 - Admin (authenticated user whose email = admin email): full access.
Storage buckets: "designs" (public read, admin-only write; also used for logo, artist photo, package and testimonial images), "inquiry-refs" (private; admin reads via signed URLs; uploads via server route with size/type checks).
Provide seed SQL: sample categories, FAQs, 3 starter packages (e.g. "Simple Hands", "Party/Eid Special", "Bridal Complete", with clearly placeholder prices the owner must update), a few add-ons, settings (pre-filled with the owner details from section 1), and 3 placeholder designs, so the site looks complete on first run. Do NOT seed fake customer testimonials as visible: seed 2 sample testimonials marked hidden, labelled "SAMPLE - replace with real review", so no fake reviews are ever shown to the public.

=====================
7. NOTIFICATIONS (new inquiry): WhatsApp + Email, both free
=====================
On every saved inquiry, server-side, run all enabled channels in parallel (Promise.allSettled), without blocking the response to the visitor. Log failures and store per-channel results in inquiries.notification_status. Respect the notification toggles from site_settings.

 Channel 1: WhatsApp to the owner (CallMeBot)
   GET https://api.callmebot.com/whatsapp.php?phone={CALLMEBOT_PHONE}&text={urlencoded}&apikey={CALLMEBOT_API_KEY}
   Message format: "New {Booking/Quote} request - {name} - {phone} - {occasion} on {date} - {location} - {package or design or 'no reference'}. View: {site}/admin/inquiries/{id}"

 Channel 2: Email to the owner (Resend, free tier)
   Send to the notification email (settings, falling back to NOTIFY_EMAIL env). Clean, branded HTML email (plus plain-text fallback) with ALL submitted details laid out clearly, tap-to-call and WhatsApp links for the customer's phone, reference images as links, and a big "Open in admin" button. Subject: "New {Booking/Quote}: {name} ({occasion}, {date})".
   Use the Resend default sender (onboarding@resend.dev) until a custom domain is verified, with FROM_EMAIL env override afterwards. Note: without a verified domain, Resend can only deliver to the account owner's own email, which is fine for owner alerts.

 Channel 3 (optional, env-driven): Confirmation email to the customer
   Only if the customer provided an email AND CUSTOMER_CONFIRMATION_EMAIL=true AND a verified FROM_EMAIL domain is configured. Otherwise skip silently (status "skipped"). Warm, branded "We got your request, we'll contact you soon" message with a summary and the WhatsApp link. Include the owner's reply-to.

 Admin also gets a visual "New" badge/counter on new inquiries inside the panel.
 In the README include exact step-by-step instructions to: activate CallMeBot (add their number to contacts, send "I allow callmebot to send me messages", receive API key), and create a Resend account + API key, with the free-tier limits (about 100 emails/day, 3,000/month) and the domain caveat explained in plain language.

=====================
8. SECURITY & QUALITY
=====================
 - Never expose service-role key or admin secrets to the client. Env validation at startup (zod).
 - Sanitize all text input (and escape everything inserted into emails/WhatsApp text to prevent injection), validate server-side, limit file types/sizes, strip EXIF/location data from uploaded images.
 - Security headers (CSP, X-Frame-Options, Referrer-Policy), CSRF-safe patterns, HTTPS only.
 - Hash IPs for rate limiting; do not store raw IPs.
 - Clean folder structure, reusable components, typed everything, ESLint + Prettier, no dead code, meaningful commit messages.
 - Basic tests for the validation schemas, the settings helper fallbacks, and the inquiry API route (including: one notification channel failing does not stop the inquiry being saved).
 - .env.example with every variable explained.

Environment variables to include in .env.example:
 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL (hinabyabiha@gmail.com), NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, CALLMEBOT_PHONE (923431154881), CALLMEBOT_API_KEY, RESEND_API_KEY, NOTIFY_EMAIL (hinabyabiha@gmail.com), FROM_EMAIL (optional, defaults to onboarding@resend.dev), CUSTOMER_CONFIRMATION_EMAIL (optional, default false)
 (The public WhatsApp number is NOT an env var: it comes from site_settings so it can be edited in admin.)

=====================
9. DELIVERABLES
=====================
 1. Full working codebase
 2. SQL migrations + seed file
 3. README with a NON-TECHNICAL step-by-step guide covering: creating the Supabase project, running SQL, creating the single admin user and disabling signups, creating buckets, getting Turnstile keys, activating CallMeBot, setting up Resend email, setting env vars, deploying to Vercel/Netlify, connecting a custom domain, and how to use each admin section (especially Packages and Profile & Site Settings)
 4. GitHub Actions keep-alive workflow
 5. A final checklist confirming each requirement above is done, and a list of anything you could not complete and why

Build order: (1) project setup + design system/tokens + settings helper, (2) DB + RLS + storage, (3) admin auth, (4) admin Profile & Site Settings page (so everything else reads from it), (5) admin designs CRUD + uploads, (6) admin Packages page + public /packages, (7) public gallery + design pages, (8) booking/quote form + notifications (WhatsApp + email), (9) admin inquiries + availability, (10) landing page polish + animations, (11) SEO/perf/accessibility pass, (12) README + final QA on mobile.

=====================
10. PROGRESS TRACKING (mandatory, so any new agent can continue if this session stops)
=====================
Create a file named PROGRESS.md in the project root BEFORE writing any other code, and keep it updated throughout.

PROGRESS.md must contain:
 1. Project summary (2-3 lines) and the tech stack in use
 2. The build order checklist (all 12 steps), each marked [ ] not started, [~] in progress, or [x] done
 3. "Current step": exactly what is being worked on right now
 4. "Next steps": the next 3-5 concrete tasks, in order
 5. "Decisions made": any choices that differ from this brief, with the reason
 6. "Known issues / TODO": bugs, unfinished items, things skipped and why
 7. "Files created so far": short list of key files and what each does
 8. "How to run": install, dev, build, and test commands, plus which env variables are needed
 9. "Last updated": date and time

Rules:
 - Update PROGRESS.md after EVERY completed task, not only at the end of a step. Assume the session can be cut off at any moment.
 - Commit to git after every completed step (and after any large task) with a clear message, including the updated PROGRESS.md in the same commit.
 - Keep the codebase always in a runnable state: never leave half-written files that break the build. Finish or stub the current file before moving on.
 - At the start of any session, if PROGRESS.md already exists, read it first, verify the repo state matches it, and continue from "Next steps" instead of starting over.
 - Keep this original brief available in the repo as docs/BRIEF.md (save it there at the start), so a new agent can re-read the full requirements.
 