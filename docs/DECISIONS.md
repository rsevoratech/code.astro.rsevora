# Decisions

## Technical (decided)

| Decision    | Choice                                                     | Why                                                                                  |
| ----------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Framework   | Astro 7, static output                                     | Same proven setup as client sites; fast, no server to run or secure                  |
| Styling     | Plain CSS with design tokens, no Tailwind                  | One small token file controls the brand; scoped styles per component                 |
| Hosting     | Cloudflare Workers static assets                           | Free, global, instant rollback, preview URL per branch                               |
| Enquiries   | Google Apps Script → Google Sheet + email                  | No backend, free, DPDP-ready retention; WhatsApp/email fallback so no lead is lost   |
| Brand       | Dark theme, Signal Red `#E02D2D` (text on dark: `#FF5252`) | Chosen on the design canvas, 7 Dec 2026                                              |
| Fonts       | Space Grotesk (headings), Inter (text), JetBrains Mono     | Self-hosted via Fontsource — no Google Fonts requests, no CSP exceptions             |
| Animations  | CSS only, scroll-driven where supported                    | No JavaScript animation library; all motion off for `prefers-reduced-motion`         |
| Positioning | Full IT solutions company, not limited to any technology   | Stacks are shown as examples, never as a boundary                                    |
| Core pitch  | "You run the business. We run the IT."                     | Rsevora builds, then hosts, maintains and keeps developing — not build-and-hand-over |

## Business (open)

Each item below is switched off on the site until it has a value. Fill it in [`src/data/business.ts`](../src/data/business.ts) or [`src/data/site.ts`](../src/data/site.ts).

- [ ] **Consultation meeting** — free? (`consultationPrice`, e.g. `'Free'`)
- [ ] **Tech health audit** — free or paid, and turnaround (`auditPrice`, `auditLength`)
- [ ] **Discovery sprint** — price and length (`sprintPrice`, `sprintLength`)
- [ ] **Bug-fix warranty** after launch, in days (`warrantyDays`) — adds a promise when set
- [ ] **Starting price** for full projects (`projectsFrom`)
- [ ] **Care plan prices** — Essential and Growth (`plans`); Growth development hours (`growthHours`); Essential support hours (`supportHours`)
- [ ] **Registrations** — Udyam/MSME, GST, certifications, cloud partner badges (`site.registrations`)
- [ ] **Registered company name** for the footer (`site.legalName`)
- [ ] **Booking link** — Cal.com or Calendly (`site.bookingUrl`); until then "Book a meeting" opens the enquiry form
- [ ] **Company profile PDF** (`site.companyProfile`)
- [ ] **City** to show beside contact details (`site.contact.city`)
- [ ] **About paragraph, team, proof numbers, testimonials** ([`home.ts`](../src/data/home.ts))
- [ ] **Domain** (`site.url`) and a domain email address

## Claims to confirm

These are on the site now. Confirm each is true and that contracts will honour it, or edit [`home.ts`](../src/data/home.ts):

- [ ] Promises: NDA before the first call, client owns all code and IP, milestone-based payments, demo every two weeks, dedicated project manager.
- [ ] Care plans: 24/7 monitoring, daily backups, SLA-backed 24/7 support (Full IT partner).
- [ ] Comparison table rows about Rsevora, large IT firms and freelancers.
- [ ] FAQ answers (pricing model, ownership, taking over other vendors' systems).
- [ ] Industries list — remove any you would not take on.
