# PORTE — Volume 01 / The Door Collection

A fictional, phase-one furniture storefront built around doors. The desktop experience is a minimal, low-text product catalogue; mobile becomes a full-screen, vertical discovery feed with TikTok-style pacing and Amazon-style shopping detail. The house palette is a royal blue system — deep cobalt, bright cobalt and pale sky — set against a cool blue-white, with warm timber reserved for the product imagery.

No frameworks, no build step, no external image or font requests. Open `index.html` directly, or serve the folder.

## Preview

```bash
# from this folder
python -m http.server 8080
```

Then open <http://127.0.0.1:8080>.

## What is here

**Desktop**
- Short hero, finish pills, eight-door catalogue, customize band, one-line newsletter
- Live search, category filters, finish filtering from the palette, sorting
- Quick-view product sheet with finish, standard/made-to-measure sizing, quantity
- A "Customize" entry in the header, the bespoke section and every quick view opens the configurator
- Saved drawer, cart drawer, finish-sample request, consultation form, contact form, newsletter success

**Mobile**
- Top bar: wordmark, Search and Account; bottom bar: Home, **Discover** (compass), Bag (Saved doors live under Account)
- Home: a simple full-screen "Doors, made simple." intro, then all doors with category tabs, filter and sort, then a "Make it yours." customize card
- Discover: TikTok-style full-screen feed of every door, one per swipe, with category chips, a counter and one "Continue" button (opens details: finish, size, customize, add to bag)
- Right-hand action rail on Discover slides: **Contact, Save, Customize, Share** (Customize opens one sheet: customize this door + filters)
- Filter bottom sheet for door type and finish, with a live result count
- Saved, bag, checkout and account views
- Bottom-sheet product details with a fixed purchase bar and a direct customize link

**Configurator**
- Live SVG door preview that updates with model, finish, handle, kickplate, smart lock, soft-close hinges and sizing
- Price recalculates for finish, hardware, accessories and made-to-measure work
- Customized items enter the bag as a separate line with their own generated preview thumbnail

**Persistence** — cart, saved doors, likes and the follow state are stored in `localStorage`.

## Ordering flow — `order.html`

Bag checkout, "Order now" in the customizer and "New order" in the portal all open the wizard. Steps: **Design** (product; buy as shown / predefined template / custom with 1–20 photos) → **Measure** (height ≤ 2.16 m, width, thickness, or request a visit) → **Options** (color, opening side, key + 4 key types, quality, custom glass, quantity) → **Details** (sign in or register, customer address, separate order location with map pin) → **Review** → **Payment** (pay later / 50% deposit / full, OTP) → order number and next steps. The door preview and the price breakdown update on every change; transport is free above 5 units. The draft is saved, so going back never loses values.

## Portal — `portal.html`

One portal, switch role in the sidebar (or tap the avatar on mobile). All 28 order statuses from the requirements are modelled, with role-specific actions that move an order through the workflow:

| Role | Screens |
| --- | --- |
| Customer | My orders, tracking timeline, design approval, confirm or reject final amount, pay, confirm installation, notifications, profile |
| Seller / Admin | Dashboard, orders (needs action, new, payments, rejected/returned…), order detail, prepare/update payment, send to designer, review final amount, OTP payment processing, send to workshop / installer / salesperson |
| Designer | Design queue, measurement visits, upload design versions, record measurements, confirm final order & price |
| Workshop | Production board, readiness checklist, progress updates, mark completed, return for revision |
| Installer | Today / upcoming / to schedule, schedule, confirm arrival, complete with photos, return |
| Salesperson | Balance collection, follow-up log, record payment, forward to installer |
| Super Admin | Overview, all orders, products & templates, configuration, pricing, users & roles, SMS templates, reports, audit log |

Mock data lives in `data.js` and is stored in `localStorage`, so a change made in one role shows up in the others. **Reset demo data** in the sidebar restores the seed. Demo OTP code: `123456`.

```
data.js     mock catalogue, statuses, seed orders, pricing, workflow store
door-photo.js  door photo with the chosen colour multiplied over the door leaf
ui.js       icons, door photo labels, modal, OTP, toast, upload helpers
kit.css     shared components (fields, badges, modal, upload, switches)
order.*     customer ordering wizard
portal.*    role portal
```

## Files

```
index.html                  page structure (desktop + mobile + overlays)
styles.css                  design system, desktop layout, mobile app UI
app.js                      catalogue data, rendering, state, interactions
assets/doors/*.jpg          door photos (9:16, AI-generated); the older .svg scenes are kept but no longer used
scripts/generate-doors.mjs  generator for all eight scenes
preview/                    reference screenshots
```

## Art direction

The eight door pictures are AI-generated photographs (9:16, 864 × 1536 JPG), one per door, cropped differently for the catalogue (3:4) and the mobile feed (full screen). The original SVG illustrations made by `scripts/generate-doors.mjs` are still in `assets/doors/` but no longer used. To preview other colours, `door-photo.js` lays the chosen colour over the door leaf with a multiply blend (each door's outline is stored there), so grain and shadows stay visible. Multiply can only darken, so light colours barely change a dark door.

Typography is sans-serif throughout: Century Gothic for display headlines and product names, Bahnschrift for labels and interface text, and Candara for reading copy.

The UI is deliberately minimal: rounded surfaces (12 / 18 / 28 px radii), filled pill buttons and chips instead of outlines, sentence-case labels at 13–15px, and as little copy as possible. Radii and shadows are tokens at the top of `styles.css`.

The product data lives at the top of `app.js`. Add a door there, add a matching 9:16 photo as `assets/doors/<slug>.jpg`, and it automatically appears in the catalogue, search, saved grid and mobile feed.
