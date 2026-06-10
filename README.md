# SJS Finserve — Website Redesign

A modern, premium, finance-grade redesign of [sjsfinserve.com](https://sjsfinserve.com/),
inspired by Bajaj Capital's UX while preserving SJS Finserve's brand identity. Built as a
**static site** (Tailwind via CDN + vanilla JS) — no build step, host anywhere.

---

## Run it

No build step. It's a static site.

- **Easiest:** double-click `index.html` to open it in your browser.
- **Recommended (avoids `file://` quirks):** serve the folder locally:
  ```bash
  python -m http.server 5500       # then open http://localhost:5500
  ```
  or use the VS Code **Live Server** extension.

> Tailwind and Google Fonts load from a CDN, so the styled view needs an internet
> connection. See "Going to production" to remove that dependency.

---

## Pages

| File | Purpose |
|---|---|
| `index.html` | Homepage — hero + lead form, stats, solution, services, live SIP calc, why-us, process, testimonials, FAQ, blog teaser, contact |
| `about.html` | About — commitment, vision, process, company profile + team (placeholders) |
| `services.html` | Services overview → links to the 4 detail pages |
| `mutual-funds.html` | Mutual Funds (SIP/SWP/Lumpsum) — full copy + sidebar lead form |
| `sifs.html` | AIF / SIFs (Alternative & Specialized Investment Funds) — *placeholder copy* |
| `insurance.html` | Insurance (Protect pillar) — *placeholder copy* |
| `wealth-management.html` | Wealth Management — *placeholder copy* |
| `portfolio-diversification.html` | Portfolio Diversification & Risk Management — *placeholder copy* |
| `security-trustee.html` | Security Trustee — full copy, Key Functions, Benefits table |
| `calculators.html` | Tabbed **SIP · SWP · Return (Lumpsum) · EMI** calculators |
| `blog.html` | Blog listing |
| `blog-why-invest-in-mutual-funds.html` | Full article |
| `contact.html` | Contact details, lead form, map embed |
| `login.html` | Branded **client login** (split-screen) — mirrors the real InvestWell portal fields, then redirects to it |

## Project structure

```
*.html                          Pages (each includes shared header/footer placeholders)
assets/
  css/styles.css                Design tokens + component classes + animations
  js/partials.js                Shared header, mobile drawer, footer, WhatsApp float + active-nav
  js/main.js                    Header scroll, drawer, FAQ, carousel, counters, scroll-reveal
  js/sip-calculator.js          Homepage SIP widget + donut
  js/calculators.js             Calculators page (SIP/SWP/Return/EMI) + donuts + tabs
  js/lead-form.js               Validation + WhatsApp/mailto composer (binds every lead form)
  js/login.js                   Client-login validation, password show/hide, remember-me, portal redirect
SJS website content new.docx    Source-of-truth content (client supplied)
```

## How the shared layout works

The header, mobile drawer, footer and WhatsApp button live **once** in
`assets/js/partials.js` and are injected into `<div id="site-header">` / `<div id="site-footer">`
on every page. **Edit the nav/footer there and it updates everywhere.** Script order matters
and is the same on every page (all `defer`):

```html
<script src="assets/js/partials.js" defer></script>   <!-- inject header/footer first -->
<script src="assets/js/main.js" defer></script>        <!-- then bind interactions -->
<script src="assets/js/calculators.js" defer></script> <!-- calculators page only -->
<script src="assets/js/lead-form.js" defer></script>
```

To add a new page: copy the `<head>` of any inner page (update title/description/canonical
+ breadcrumb JSON-LD), add the two placeholders + the script block, and add a nav entry in
`partials.js` (`SERVICES`/`ABOUT` arrays or the nav list).

## Brand system

| Token | Value | Use |
|---|---|---|
| `primary` | `#FE8423` | CTAs, accents, highlights |
| `ink` | `#1B1D21` | headings, footer, body |
| `navy` | `#16213A` | premium dark surfaces, hero, stats |
| `muted` | `#69727D` | body text |
| `tint` | `#FFF4EB` | soft section backgrounds |

Fonts: **Poppins** (headings) + **Inter** (body). Tokens are mapped in each page's inline
`tailwind.config` and as CSS variables in `styles.css`. Reusable classes:
`.btn-primary/.btn-outline/.btn-ghost-light`, `.card/.card-hover`, `.section`, `.eyebrow`,
`.icon-badge`, `.link-arrow`, `.field`, `.faq-item`, `.prose`, `.data-table`, `.calc-tab`.

## Forms (no backend)

Lead forms validate **Name + 10-digit Mobile** (Email optional), then open a **prefilled
WhatsApp chat** to `+91 85953 22903` and show an inline success state; the contact form also
has a **mailto fallback** to `info@sjsfinserve.com`. Any `<form data-source="...">` with a
unique `id` and a sibling `#<id>Success` block is auto-wired. Change the destination in
`assets/js/lead-form.js` (`WHATSAPP_NUMBER` / `EMAIL`).

## Client login

`login.html` is a premium, on-brand front for your existing **InvestWell** client portal.
It mirrors exactly what the real portal asks for (Username · Password · Remember Me ·
Forgot Password), adds a password show/hide toggle and "remember username", then — on a
valid submit — **redirects to `https://sjsfinserve.investwell.app/app/#/login`** where the
real authentication happens (no credentials are stored or checked locally; only the
username is optionally remembered via `localStorage`). All "Client Login" links across the
site point here. To change the portal target, edit `PORTAL_URL` in `assets/js/login.js`.

## Calculators

`assets/js/calculators.js` — verified formulas:
- **SIP:** `FV = M·((1+i)^n−1)/i·(1+i)`
- **Lumpsum:** `FV = P·(1+r)^n`
- **SWP:** `Bal = P·(1+i)^n − W·((1+i)^n−1)/i`
- **EMI:** `EMI = P·r·(1+r)^n / ((1+r)^n−1)`

All figures are illustrative only (disclaimers shown on-page).

---

## Items to confirm / supply (placeholders in the build)

- **"AIF / SIFs"** — the site shows **both terms** (per your decision). Confirm the final
  wording, or pick one, once decided.
- **Real stat numbers** — years, families, investments, AMC partners (marked `*`; edit the
  `data-count` attributes in `index.html` and the stat cards in `about.html`).
- **Testimonials** — three placeholders on the homepage; replace with real quotes.
- **AIF/SIFs, Insurance, Wealth Management & Portfolio Diversification copy** — currently
  professional placeholder text (flagged on-page); replace with client-final wording.
- **Company Profile & Team** — `about.html` has placeholders to replace.
- **High-resolution logo** — a text "SJS" badge stands in (header/footer in `partials.js`).
- **Map pin & social links** — contact map is approximate; socials point to generic URLs.

## Going to production (optional hardening)

- Replace the Tailwind **CDN** with a compiled stylesheet
  (`npx tailwindcss -o build.css --minify`) to drop the runtime dependency and shrink CSS.
- Self-host fonts; add a real `favicon.ico`, social share image, `sitemap.xml` + `robots.txt`.
- If WhatsApp/mailto isn't enough, wire the forms to a backend/CRM.
- Run Lighthouse (mobile) and address any flagged performance/SEO/a11y items.
