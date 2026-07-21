# GLOBOLD Group — Website

A two-page, production-ready marketing site: **Landing** (`index.html`) and
**Contact** (`contact.html`), plus placeholder `privacy.html` / `terms.html`
so the footer has no dead links. Pure HTML/CSS/JS — no build step, no
framework, no external dependencies beyond Google Fonts. Drop it on any
static host and it works.

## 1. Hosting it

Any static host works as-is:

- **Netlify / Vercel / Cloudflare Pages** — drag-and-drop the unzipped
  folder, or connect it as a git repo. No build command needed
  (publish directory = project root).
- **GitHub Pages** — push to a repo, enable Pages on the root.
- **S3 / any web server (Nginx, Apache, etc.)** — upload the files as-is;
  `index.html` is already the default document.

Before going live:

1. Update every `https://www.globoldgroup.com/...` URL (canonical tags,
   Open Graph/Twitter tags, `robots.txt`, `sitemap.xml`, JSON-LD) to the
   real production domain.
2. Wire the contact form to a real endpoint — see §5.
3. Replace the placeholder figures in the Impact section — see §4.
4. Replace `privacy.html` and `terms.html` with real policy copy.

## 2. File structure

```
index.html              Landing page
contact.html            Contact page
privacy.html            Placeholder legal page (noindex)
terms.html               Placeholder legal page (noindex)
robots.txt / sitemap.xml SEO basics
assets/css/style.css     Full design system (tokens + components)
assets/js/network.js     "Network Weave" canvas motif (hero / final CTA / contact hero)
assets/js/main.js        Nav, mobile menu, scroll reveals, process progress,
                          metric count-up, form validation
assets/img/favicon.svg   Node-mark favicon
assets/img/og-image.png  Social share image (generated, not stock photography)
```

## 3. Design system

**Concept.** Everything traces back to one motif — the **Network Weave**:
nodes and connecting lines standing in for capital, ideas, and
relationships moving between markets. It appears as the animated hero
canvas, the final-CTA background, small decorative glyphs on the location
cards, and the logo mark itself (three nodes, one line each). Everything
else is kept deliberately quiet so that motif stays the memorable thing.

**Color tokens** (`assets/css/style.css`, `:root`):

| Token | Hex | Use |
|---|---|---|
| `--navy-950` | `#0A1220` | Primary dark ground (hero, industries, footer) |
| `--ivory` | `#F6F4EE` | Primary light ground |
| `--ivory-dim` | `#EFECE3` | Secondary light surface (alternating sections) |
| `--ink` | `#10141C` | Primary text on light |
| `--cobalt` | `#2E4BFF` | Primary accent — CTAs, links, focus rings |
| `--emerald` | `#12A579` | Growth accent — process line, industries dot, metrics |
| `--amber` | `#C89B3C` | Restrained third accent — investment/impact highlights |

All text/background pairings were chosen for WCAG AA contrast at their
intended sizes (body ink-on-ivory, ivory-on-navy, white-on-cobalt buttons).

**Type system** — one typeface, **Manrope**, used everywhere (headlines,
nav, body copy, buttons, labels, captions). Weights 400–800 are loaded;
hierarchy comes from weight, size, and letter-spacing rather than
switching families — bold/800 for headlines, 600 for nav and small
tracked-caps labels (eyebrows, service indices, metric captions), 400–500
for body copy. `--font-display`, `--font-body`, and `--font-mono` in
`style.css` all point to the same Manrope stack, so the whole site reads
as one consistent, cohesive voice.

Fluid type scale via `clamp()` — see `--fs-*` tokens — so headlines scale
smoothly from 375px to ultra-wide without separate breakpoint overrides.

**Components** — all in `style.css`, organized by section (buttons, nav,
hero, service rows, cards, industry chips, process track, metrics,
insight cards, final CTA, footer, form). Every interactive element has
explicit hover, focus-visible, active/loading, and error states defined
next to its base style.

## 4. Content flagged for verification

Per the brief, **no invented client names, testimonials, awards, or
performance figures** are used anywhere. Two content areas need real
input before publish:

- **Impact metrics** (`index.html`, `#impact`): capital facilitated is
  confirmed at `$50M+`. The other three figures (`100+` businesses
  advised, `20+` markets supported, `50+` strategic partnerships) are
  still placeholders and should be confirmed before publish — update
  `data-value` / `data-display` on each `.metric .num` element as real
  numbers come in.
- **Insights cards** (`index.html`, `#insights`): three sample article
  cards illustrate the intended editorial format (category label, title,
  summary, read time) using the content categories from the brief. Swap
  in real published articles when available.

## 5. Contact form

The form (`contact.html`) is fully built out client-side: labeled fields,
inline validation, accessible error messages, visible focus states,
loading state on submit, and success/error status messaging — but it has
**no backend wired up**, since none was specified. In `assets/js/main.js`,
the `form.addEventListener("submit", ...)` handler currently simulates a
network call with `setTimeout`. To go live, replace that block with a real
`fetch()` call to whichever you choose:

- A form backend like Formspree, Basin, or Getform (fastest to ship)
- Netlify Forms (if hosting on Netlify — just add a `netlify` attribute)
- A custom API route / serverless function that emails
  `info@globoldgroup.com`

The success/error copy already matches the brief exactly, so no UI changes
should be needed — only the fetch call and its response branching.

## 6. Accessibility notes

- Skip-to-content link on every page.
- Full keyboard operability: mobile menu traps focus to itself while
  open, closes on `Escape` and returns focus to the toggle button.
- Visible `:focus-visible` ring (cobalt, 2.5px, offset) on every
  interactive element, including on dark backgrounds (lighter blue variant).
- Form fields have persistent visible labels, `aria-required`,
  `aria-describedby` linking to error text, and `aria-invalid` toggled on
  validation — errors never clear entered data.
- `prefers-reduced-motion: reduce` is respected globally: all CSS
  transitions collapse to ~0ms and the Network Weave canvas renders a
  single static frame instead of animating.
- Color pairings target WCAG 2.2 AA at their used sizes.

## 7. Responsive behavior

Mobile-first breakpoints at 560 / 640 / 760 / 900–920 / 980px cover the
375–1440px+ range requested. Specific adaptations:

- Nav collapses to a full-screen dark menu under 920px, with a
  large-type link list and a prominent consultation CTA.
- The process section switches from a horizontal, scroll-linked
  progress line to a vertical timeline under 900px.
- Service rows, industry chips, cards, and the contact form grid all
  restack to single columns on narrow viewports — no horizontal
  overflow, 44px+ touch targets throughout.

## 8. Motion

- Header: transparent-over-hero → solid + blurred on scroll.
- Section content fades/slides up on scroll via `IntersectionObserver`
  (`.reveal`), with per-card stagger on grids (`.reveal-stagger`).
- Process line fill and active-step state are driven by scroll position
  (desktop only; mobile uses a static vertical line).
- Impact metrics count up once, on first scroll into view.
- All of the above are instant/static when reduced motion is requested.

---

Built as a static hand-off: no `node_modules`, no build step. Open
`index.html` directly in a browser to preview locally, or run any static
file server (e.g. `python3 -m http.server`) from this folder.
