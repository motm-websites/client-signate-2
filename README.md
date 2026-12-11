# SignaTE – Dahej Industrial Expo 2026 Landing Page

A static, single-page exhibition website for **SignaTE, a Tata Elxsi product**, at
Dahej Industrial Expo 2026 (Hall AA, Booth AA29A, 16–18 December 2026).

The site is plain HTML, CSS and a small vanilla JavaScript file. Deploying it needs no
build step, Node.js, npm, framework, backend, database, form service or environment
variables. You can copy the folder as-is into an S3 bucket.

---

## 1. Folder structure

```
/
├── index.html                  Landing page (all sections, SEO meta, JSON-LD)
├── 404.html                    Not-found page (used by CloudFront error responses)
├── robots.txt
├── sitemap.xml
├── favicon.ico                 16/32/48 px, cut from the SignaTE logo mark
├── favicon-32.png
├── apple-touch-icon.png        180 × 180
├── README.md                   This file (do not upload; see the sync command)
└── assets/
    ├── css/style.css           All styles (no framework)
    ├── js/main.js              Progressive enhancement only (header, menu, reveal, exhibition popup)
    ├── fonts/                  Self-hosted Poppins 500/600/700 + Inter variable (woff2, latin)
    │   ├── inter-latin-var.woff2
    │   ├── poppins-latin-500.woff2
    │   ├── poppins-latin-600.woff2
    │   └── poppins-latin-700.woff2
    └── images/
        ├── signate-logo.png                 Supplied SignaTE logo (whitespace trimmed only)
        ├── hero-control-room-1376.jpg       Hero, desktop
        ├── hero-control-room-800.jpg        Hero, tablet
        ├── hero-control-room-mobile.jpg     Hero, mobile portrait crop
        ├── og-signate-dahej-expo-2026.jpg   1200 × 630 social sharing image
        ├── signate-panel-monitoring.jpg     "Meet SignaTE" image
        ├── asset-pump.jpg                   Asset card – Pumps (560 × 700)
        ├── asset-motor.jpg                  Asset card – Motors (560 × 700)
        ├── asset-generator.svg              Asset card – Generators (illustration, 560 × 700)
        ├── asset-transformer.jpg            Asset card – Transformers (560 × 700, CC0 photo)
        ├── engineering-team.jpg             Tata Elxsi section
        └── pump-station.jpg                 Expo invitation background
```

Total size is about 1.2 MB. HTML, CSS and JS together are about 90 KB uncompressed.

### Image notes
- **Generators:** I could not find a suitable licence-free generator photograph,
  so this card uses a technical SVG illustration styled to match the photo cards.
  To swap in a photo, add a 560 × 700 JPG (4:5) and change the `src` in the
  **Assets Monitored** section of `index.html`.
- **Transformers:** a cropped copy of "High-voltage transformer 750 kV" from Wikimedia
  Commons, released under **CC0 1.0** (public domain dedication, no attribution
  required). Source:
  https://commons.wikimedia.org/wiki/File:High-voltage_transformer_750_kV_Трансформатор_750_кВ.jpg
  The file is stored locally; the page does not load it from Wikimedia.
- **Pumps and Motors:** crops of the existing pump-room photograph from the previous site.
- The logo is the supplied file, cropped only to remove surrounding whitespace. Its
  background is white, so the page always shows it on a white surface (the header,
  and a white plate in the footer).
- Tata Elxsi appears only as the name in the text and inside the supplied SignaTE
  logo lock-up ("A TATA ELXSI Product"). No separate Tata Elxsi logo is used.

---

## 2. Preview locally

**Quickest:** double-click `index.html`. The page works from `file://`. Favicons may
not appear there because they use root paths (`/favicon.ico`).

**Closest to production:** serve the folder over HTTP with any static server, for example:

```bash
# Python 3 (if installed)
python -m http.server 8080
# then open http://localhost:8080
```

Or use the "Live Server" extension in VS Code. No install step is needed.

---

## 3. Deploy to AWS S3

1. **Create a bucket** (e.g. `signate-expo-site`) in your preferred region.
   Keep **Block all public access = ON**. CloudFront reads the bucket privately
   through Origin Access Control.
2. **Upload the files** with the AWS CLI from this folder:

```bash
BUCKET=s3://signate-expo-site

# Long-cache static assets (fonts, images, css, js)
aws s3 sync ./assets "$BUCKET/assets" --delete \
  --cache-control "public, max-age=604800"

# Fonts: make sure the content type is correct
aws s3 cp ./assets/fonts "$BUCKET/assets/fonts" --recursive \
  --content-type "font/woff2" --cache-control "public, max-age=31536000, immutable" \
  --metadata-directive REPLACE

# Root files: short cache so content edits show quickly
aws s3 cp index.html  "$BUCKET/" --content-type "text/html; charset=utf-8" --cache-control "public, max-age=300"
aws s3 cp 404.html    "$BUCKET/" --content-type "text/html; charset=utf-8" --cache-control "public, max-age=300"
aws s3 cp robots.txt  "$BUCKET/" --content-type "text/plain; charset=utf-8" --cache-control "public, max-age=3600"
aws s3 cp sitemap.xml "$BUCKET/" --content-type "application/xml; charset=utf-8" --cache-control "public, max-age=3600"
aws s3 cp favicon.ico "$BUCKET/" --content-type "image/x-icon"
aws s3 cp favicon-32.png "$BUCKET/" --content-type "image/png"
aws s3 cp apple-touch-icon.png "$BUCKET/" --content-type "image/png"
```

You can also upload through the S3 console. Upload the **contents** of this folder
(not the folder itself) and skip `README.md` and `.git`.

Asset filenames are not content-hashed. If you replace an image, CSS or JS file under
the same name, either rename it or invalidate the CloudFront cache (see below).

---

## 4. CloudFront configuration notes

| Setting | Value |
|---|---|
| Origin | The S3 bucket (REST endpoint, **not** the website endpoint) |
| Origin access | **Origin Access Control (OAC)**; apply the bucket policy CloudFront generates |
| Default root object | `index.html` |
| Viewer protocol policy | Redirect HTTP to HTTPS |
| Allowed methods | GET, HEAD |
| Cache policy | `CachingOptimized` (honours the `Cache-Control` headers set above) |
| Compression | On (Brotli + Gzip) |
| Custom error responses | 403 → `/404.html`, response code **404**; 404 → `/404.html`, response code **404** |
| Alternate domain (CNAME) | The production domain (see §5), with an ACM certificate in **us-east-1** |
| HTTP versions | HTTP/2 and HTTP/3 |
| Price class | Include Asia (India) edge locations, since visitors are on-site in Gujarat |

Optional: attach the managed **SecurityHeadersPolicy** response-headers policy.
If you add a Content-Security-Policy, the page needs `script-src 'self'` and
`style-src 'self'`. The JSON-LD block is data, not executable script, and it has no
inline event handlers.

After each re-deploy, invalidate the changed paths:

```bash
aws cloudfront create-invalidation --distribution-id <ID> --paths "/index.html" "/assets/*"
```

---

## 5. SEO configuration

**Production domain:** the site currently uses **`https://expo.signate.io/`** as the
canonical domain. This is an assumption; nobody has confirmed the final domain. Before
going live, replace that string in these three files if the real domain is different:

- `index.html`: canonical, `og:url`, `og:image`, `twitter:image`, JSON-LD `@id`/`url`/`image`/`logo`
- `sitemap.xml`
- `robots.txt`

Do not use a staging or CloudFront `*.cloudfront.net` URL as the canonical.

What is in place:

- **Title:** SignaTE at Dahej Industrial Expo 2026 | AI-Powered Asset Health Monitoring
- **Meta description:** Meet SignaTE, a Tata Elxsi product, at Dahej Industrial Expo 2026. Discover AI-powered electromechanical asset health monitoring at Hall AA, Booth AA29A.
- **Meta keywords:** SignaTE, Electromechanical Asset Health Monitoring, AI-Powered Asset
  Monitoring, Predictive Maintenance, Motor/Pump Health Monitoring, Industrial Asset
  Monitoring, Dahej Industrial Expo 2026
- **Semantic HTML5:** `header`, `nav`, `main`, `section` (each labelled by its heading),
  `figure`, `footer`, `time`
- **Headings:** exactly one `h1` (hero); every section has an `h2`; cards and steps use `h3`
- **Canonical, Open Graph and Twitter Card** tags, using a 1200 × 630 share image
- **Structured data (JSON-LD):** `Event` (SignaTE at Dahej Industrial Expo 2026,
  16–18 Dec 2026, offline, Atali Ground, Dahej GIDC, Gujarat, IN) with a `superEvent`
  for the expo, plus `Organization` (Tata Elxsi Limited) and `Brand` (SignaTE).
  You can check it with Google's Rich Results Test once the page is live.
- **Images:** descriptive `alt` text, explicit `width`/`height` to prevent layout
  shift, lazy loading below the fold, and a responsive hero (`<picture>` with
  mobile, tablet and desktop sources)
- **Internal anchors:** `#what-is-signate`, `#differentiators`, `#how-it-works`,
  `#assets-monitored`, `#tata-elxsi`, `#meet-us`, `#expo-info`
- `robots.txt`, `sitemap.xml`, favicons, `theme-color`
- **Performance:** two critical fonts and the hero image are preloaded; there are no
  third-party requests

---

## 6. External links (complete list)

These are the only references to anything outside the site. All are plain links
that the visitor chooses to follow. The page makes **no runtime network requests** to
third parties.

| Where | Link | Type |
|---|---|---|
| Header "Book a Meeting", hero "Meet Our Team", invitation "Book a Meeting" | `mailto:signate@tataelxsi.co.in?subject=SignaTE Meeting Request – Dahej Industrial Expo 2026&body=…` | Email link |
| Invitation "Request a Product Demonstration" | `mailto:signate@tataelxsi.co.in?subject=SignaTE Product Demonstration Request&body=…` | Email link |
| Floating popup "Book a Meeting" | `mailto:signate@tataelxsi.co.in?subject=Meeting Request – SignaTE at Dahej Industrial Expo 2026&body=…` | Email link |
| Footer | `mailto:signate@tataelxsi.co.in` | Email link |
| Tata Elxsi section, footer | `https://www.signate.io/` (opens in a new tab) | Website link |
| JSON-LD only (not loaded) | `https://www.tataelxsi.com/` | Structured-data reference |

The email links open the visitor's own mail app with a pre-filled subject and an
editable template asking for Name, Company, Designation, Contact Number, Preferred
Meeting Date and Area of Interest. **The website does not collect, process or store
any visitor information.** There are no forms, inputs or dropdowns.

---

## 6a. Floating exhibition popup

A circular orange calendar button sits fixed in the bottom-right corner, above the
device safe area on phones. Clicking it opens a compact "Upcoming Exhibition" card
with the dates, booth, venue and a **Book a Meeting** email link.

| Behaviour | How it works |
|---|---|
| Toggle | The button opens and closes the card; its icon changes to ✕ while open |
| Close | ✕ button, a click outside the card, or the **Escape** key |
| Auto-invitation | On screens 768 px and wider, the card opens by itself **once per browser session**, only after a 7-second delay **and** once the visitor has scrolled past the hero. It never covers the hero. On phones it never opens by itself; the button pulses instead. |
| Remembering dismissal | `sessionStorage` key `signate-expo-popup-dismissed`. It is set when the card is closed, auto-shown or its email link is used, and is cleared when the browser tab closes. Nothing is sent anywhere. |
| Accessibility | Real `<button>` elements with labels, `aria-expanded`/`aria-controls`, a `role="dialog"` card labelled by its heading, and focus moved to the close button and back |
| Without JavaScript | The widget stays hidden. Every other email link on the page still works. |

To change the delay, edit `AUTO_OPEN_DELAY` in `assets/js/main.js`. To turn off
auto-opening completely, delete the "Gentle, delayed invitation" block in the same file.

---

## 7. Dependency audit

I audited the shipped files (`index.html`, `404.html`, `assets/**`, `robots.txt`,
`sitemap.xml`) for the following, and found none:

- `<form>`, `fetch(`, `XMLHttpRequest`, or any API endpoint
- Supabase, Google Fonts (`googleapis`/`gstatic`) or any other CDN URL
- `<iframe>`, inline event handlers or `document.write`
- Frameworks, libraries, or `import`/`require`
- PHP or any server-side code

The only scripts are `assets/js/main.js` (about 6 KB, no dependencies) and the JSON-LD
data block. With JavaScript disabled, all content and email links still
work. Only the header scroll state, mobile menu toggle, scroll reveal and the floating
exhibition popup depend on it.

What the redesign removed from the previous build: two enquiry/booking forms, a POST
to a third-party leads API, a Supabase-hosted logo, Google Fonts, and the
`partials/` + `.lpb/` page-builder tooling (Node.js preview script).

---

## 8. Browser support

The site supports current versions of Chrome, Edge, Safari (iOS and macOS), Firefox
and Samsung Internet. It respects `prefers-reduced-motion`. Tested layouts: 360 px,
390 px, tablet and 1440 px desktop.

Font licences: Poppins and Inter are both under the SIL Open Font License 1.1,
which permits self-hosting.
