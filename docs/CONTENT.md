# Editing content

Everything visitors read lives in a handful of data files. No page needs editing for routine changes.

| What                                                    | Where                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| Phone, WhatsApp, email, domain, booking link, social    | [`src/data/site.ts`](../src/data/site.ts)                                 |
| Prices, sprint length, warranty days, care plan details | [`src/data/business.ts`](../src/data/business.ts)                         |
| Homepage wording, FAQ, industries, comparison, promises | [`src/data/home.ts`](../src/data/home.ts)                                 |
| Proof numbers, testimonials, team, About paragraph      | [`src/data/home.ts`](../src/data/home.ts) (empty = hidden)                |
| Services (one page each)                                | [`src/content/services/`](../src/content/services/) — one `.md` file each |
| Case studies (one page each)                            | [`src/content/work/`](../src/content/work/) — one `.md` file each         |
| Enquiry form choices (interests, budgets, timelines)    | [`src/data/forms.ts`](../src/data/forms.ts)                               |
| Privacy notice settings (version, retention, contact)   | [`src/data/privacy.ts`](../src/data/privacy.ts)                           |
| Colours, fonts, spacing                                 | [`src/styles/tokens.css`](../src/styles/tokens.css)                       |

## Rule: empty hides, never placeholders

An empty value (`''`, `0` or `[]`) hides the element that depends on it — the price line, the warranty promise, the stats strip, the team, the "download company profile" buttons. The live site therefore never shows `[₹ X]` or "Lorem ipsum". Fill a value in and the element appears.

## Add a service

Copy any file in `src/content/services/`, rename it (the file name becomes the URL: `iot-solutions.md` → `/services/iot-solutions/`) and edit the front matter. The build checks every field; a missing or misspelt one stops the build with a clear message. `icon` must be one of the names in [`ServiceIcon.astro`](../src/components/ServiceIcon.astro).

## Add a case study

Copy a file in `src/content/work/`. Lower `order` numbers come first; the first one is the homepage's featured case study. Write `challenge`, `solution` and `result` as one or two plain sentences each — they show on the homepage. The Markdown body is the full story on the case study page.

`preview` draws a stylised screen until a real screenshot is added. To use a screenshot: put it in `src/assets/work/`, and replace `<WorkPreview …/>` with Astro's `<Image>` in [`src/pages/work/[slug].astro`](../src/pages/work/[slug].astro) and [`src/components/home/Work.astro`](../src/components/home/Work.astro).

**Only publish real clients and real numbers**, with the client's permission.

## Links that pre-fill the enquiry form

`/contact/?interest=audit#enquiry` pre-selects "A tech health audit". Interest ids: `consultation`, `sprint`, `audit`, `project`, `care`, `team`, `other`. Add `&service=<service file name>` to pre-select a service too, e.g. `/contact/?interest=project&service=data-analytics-ai#enquiry`. Useful in emails, proposals and ads.
