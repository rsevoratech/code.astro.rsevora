# Deployment

The site is hosted on **Cloudflare Workers (static assets)** and built from **GitHub**.

> **Not image- or container-based.** There is no Docker image and no server. `pnpm build` produces a folder of plain files (`dist/`: HTML, CSS, a little JavaScript, fonts, the favicon). Cloudflare stores each build as an immutable version and serves it from its global network. Nothing runs when a visitor opens a page.

## How it works

```mermaid
flowchart LR
    Dev[Developer] -->|git push / pull request| GH[GitHub repository]
    GH -->|every push & PR| CI[GitHub Actions CI<br/>type-check · build]
    GH -->|webhook| CB[Cloudflare Workers Builds<br/>pnpm install → pnpm build]
    CB -->|Master branch: wrangler deploy| Prod[Production<br/>rsevora.com]
    CB -->|other branches: wrangler versions upload| Prev[Preview URL]
    Visitor((Visitor)) --> Prod
```

| Event                         | What happens                                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Push or PR to any branch      | GitHub Actions runs the checks and shows ✅/❌ on the commit. Cloudflare builds the branch and posts a **preview URL**. |
| Merge to `Master`             | Cloudflare builds and deploys to **production**, typically within 1–2 minutes.                                          |
| Build fails                   | Nothing is deployed — the live site keeps serving the last good version.                                                |
| Something wrong in production | Roll back to any previous version in one click (see [Rollback](#rollback)).                                             |

Cloudflare does not charge for requests to static assets, so hosting is free.

## Configuration in this repository

| File                                                      | Purpose                                                                     |
| --------------------------------------------------------- | --------------------------------------------------------------------------- |
| [`wrangler.jsonc`](../wrangler.jsonc)                     | Cloudflare config: serve `dist/`, custom 404 page, clean URLs, preview URLs |
| [`public/_headers`](../public/_headers)                   | Security headers and long-term caching for build assets                     |
| [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) | CI checks on GitHub                                                         |
| [`.nvmrc`](../.nvmrc)                                     | Node.js version (24 LTS)                                                    |

Page URLs end with a slash (`/contact/`) — the form Cloudflare serves directly — so internal links never redirect.

## One-time setup

### 1. GitHub

1. Create a **private** repository and push the code.
2. _Settings_ → _Branches_ → add a rule (or ruleset) for `Master` (and optionally `Dev`):
   - Require a pull request before merging.
   - Require status checks to pass → select **Type-check and build**.

   Broken code then cannot reach `Master`, so it can never be deployed.

### 2. Cloudflare project

1. Create a free Cloudflare account.
2. _Workers & Pages_ → _Create_ → _Import a repository_ → connect GitHub and select this repository.
3. Settings:

   | Setting                            | Value                                                         |
   | ---------------------------------- | ------------------------------------------------------------- |
   | Project / Worker name              | `code-astro-rsevora` (must match `name` in `wrangler.jsonc`)  |
   | Production branch                  | `Master`                                                      |
   | Build command                      | `pnpm build`                                                  |
   | Deploy command                     | `pnpm exec wrangler deploy`                                   |
   | Builds for non-production branches | Enabled (deploy command `pnpm exec wrangler versions upload`) |
   | Build variable                     | `NODE_VERSION` = `24`                                         |

4. Save and deploy. The first build gives a `code-astro-rsevora.<account>.workers.dev` URL to check the site before the domain is ready.

No API keys or secrets are needed — the site has none, and Cloudflare reads the repository through its GitHub app.

### 3. Domain

The domain is not bought yet. Until it is, `site.url` in [`src/data/site.ts`](../src/data/site.ts) is the live workers.dev address (`https://code-astro-rsevora.rsevoratech.workers.dev`). Switch it to the real domain once connected, because canonical URLs, the sitemap and the share image (`public/og.png`, source `design/og-image.html`) are built from it.

1. In Cloudflare, _Add a domain_ → enter it → Free plan. Delete any imported `A`/`CNAME` records for `@` and `www` (registrar parking). Cloudflare shows two nameservers.
2. At the registrar, turn off DNSSEC if it is on and change the nameservers to Cloudflare's two.
3. _SSL/TLS_ → _Edge Certificates_ → turn on **Always Use HTTPS**.
4. In the Worker → _Settings_ → _Domains & Routes_ → _Add_ → _Custom domain_ → add the apex and `www`.
5. _Rules_ → _Redirect Rules_ → template **Redirect from WWW to root**.

Recommended: _Email_ → _Email Routing_ → forward `hello@<domain>` to the business Gmail, then switch `site.contact.email` to the domain address — it looks more established to enterprise buyers than a Gmail address.

## Day-to-day

1. Create a branch, make the change, open a pull request.
2. Check the CI result and open the **preview URL** Cloudflare adds to the pull request.
3. Merge — production updates automatically.

**Test locally in Cloudflare's runtime** (same headers, 404 page and URL handling as production):

```bash
pnpm build
pnpm preview:cloudflare   # http://localhost:8787
```

### Rollback

Worker → _Deployments_ → pick a previous version → _Deploy_ (or _Rollback_). It takes effect immediately; fix forward afterwards with a normal pull request.

## Alternative — Hostinger

Kept for reference in case hosting moves. Hostinger's shared hosting does not run build commands, so the site would be built in GitHub Actions and uploaded.

1. In hPanel, add the domain and point GoDaddy's nameservers to Hostinger (or set an `A` record to the server IP shown in hPanel).
2. Enable SSL for the domain in hPanel.
3. Create an FTP account and add these GitHub repository secrets: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`.
4. Add a deploy workflow that runs `pnpm install --frozen-lockfile && pnpm build` and uploads `dist/` to `public_html/`. _(Not set up — only needed if moving to Hostinger.)_

For Apache/Hostinger hosting, `public/.htaccess` already sets the HTTPS redirect, security headers, caching and the 404 page; `public/.assetsignore` keeps it out of the Cloudflare upload. Keep `.htaccess` and `public/_headers` in sync.

## Lead forms — Google Apps Script

Independent of the host. Takes about 10 minutes.

1. Sign in as the **business Google account** and create a Google Sheet named **Rsevora Leads**.
2. _Extensions_ → _Apps Script_. Replace the default code with [`apps-script/lead-handler.gs`](../apps-script/lead-handler.gs) and save. Check `NOTIFY_EMAIL` at the top.
3. _Deploy_ → _New deployment_ → type **Web app** → execute as **Me**, access **Anyone** → _Deploy_, and approve the permissions prompt.
4. Open the web app URL in a browser — it should show `{"ok":true,"service":"rsevora-leads"}`.
5. In the Apps Script editor, select **`setUpRetentionTrigger`** → _Run_ once. This schedules the daily deletion of expired enquiries (required for DPDP compliance — see [PRIVACY.md](PRIVACY.md)).
6. Paste the URL into `formEndpoint` in [`src/data/site.ts`](../src/data/site.ts), commit and push.

The handler creates two tabs on first use:

- **Leads** — one row per enquiry, including the consent record (`consent`, `noticeVersion`, timestamp) and a `Status` column. Set `Status` to `Client` to exclude a row from automatic deletion.
- **Privacy Requests** — one row per rights request, with a **Respond by** date.

Each submission is also emailed to the inbox (subject `[Website lead]` or `[Privacy request]`) with _Reply-To_ set to the sender. The permissions prompt asks for Sheets, Gmail (to send notifications and delete expired ones) and triggers.

**Updating the script later:** _Deploy_ → _Manage deployments_ → edit → _New version_. This keeps the same URL.

The site's form script sends `via=fetch` and gets JSON back; a form posted without JavaScript gets a readable thank-you or error page instead. When a change touches both, deploy the website first and the script second, so no visitor's page is older than the script it talks to.

**Without the URL** (or if a submission fails), forms offer to send the enquiry, pre-filled, on WhatsApp or by email, so leads are never lost.

The Content Security Policy in [`astro.config.mjs`](../astro.config.mjs) already allows `script.google.com`.

## Launch checklist

- [ ] Domain purchased and `site.url` updated
- [ ] DNS on Cloudflare; HTTPS working on apex, and `www` redirecting to it
- [ ] Branch protection on `Master` requires the CI check
- [ ] Business decisions filled in or left hidden on purpose ([DECISIONS.md](DECISIONS.md))
- [ ] Every claim on the site confirmed true — comparison table, promises, 24/7 monitoring, SLAs ([DECISIONS.md](DECISIONS.md#claims-to-confirm))
- [ ] Booking link (`bookingUrl`) and company profile PDF (`companyProfile`) added, or left empty on purpose
- [ ] Privacy one-time setup done and legal review items checked ([PRIVACY.md](PRIVACY.md))
- [ ] Test the enquiry form → row in Sheet + email received; test a privacy request
- [ ] WhatsApp, phone and email links tested on a real phone
- [ ] Security headers verified at [securityheaders.com](https://securityheaders.com/)
- [ ] Lighthouse (mobile) ≥ 95 for Performance, Accessibility, Best Practices, SEO
- [ ] Google Search Console verified; sitemap submitted
