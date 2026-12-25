# IMPROVEMENT PLAN: Aviation Marketplace (ecommerce-avia + ecommerce-admin)

Stand-alone sub-project of `~/Digital-Projects` (grew out of Phase 2 item B1). Agreed with Sergey on 2026-12-14.
**This file is the hand-off between Claude sessions:** start each session by reading `CLAUDE.md`, then this file; tick boxes as steps are done; add one line to the log at the bottom when you finish.

Current state of the app: `ARCHITECTURE.md` (and `../ecommerce-admin/ARCHITECTURE.md`).

## Decisions (2026-12-14)

| # | Decision |
| --- | --- |
| D1 | **One project:** the admin panel moves into this repo as a second page (`admin.html`). `ecommerce-admin` gets archived on github.com afterwards. |
| D2 | **Phase 1 = no backend.** No Firebase. Products come from JSON files in the repo; cart, orders and admin edits live in each visitor's browser (`localStorage`). |
| D3 | **Phase 2 (later) = backend admin:** real database + admin sign-in. All data access goes through one file (`src/js/common/store.js`) so phase 2 swaps only that file. |
| D4 | **Vite replaces Parcel.** |
| D5 | **Stage 0 first:** back up and lock the open Firestore database before anything else. |
| D6 | Don't upgrade Firebase to Blaze. The Storage bucket stays locked; the photos are already in `src/images/`. |

## Ground rules for every stage

- Work on branch **`upgrade-2026`**. `main` (which is the live site via `/docs`) stays untouched until stage 5. Pushing the branch is a backup only, not a deploy (ask before each push).
- Claude explains each step in plain words before doing it; one small commit per step, e.g. `Switch build from Parcel to Vite`.
- Nothing is deleted without asking. Files we drop from the repo go via `git rm` (they stay in git history) or to `~/Digital-Projects/_to_delete/`.
- Standard test after every step: `npm run dev` → page works at **375 px** (phone) and **1280 px** (desktop) widths, browser console has no red errors.

## Target structure (end of phase 1)

```text
ecommerce-avia/
├── index.html                # shop page
├── admin.html                # admin page (product editor, works in your browser)
├── vite.config.js            # two pages, output to /docs, base "./"
├── src/
│   ├── js/
│   │   ├── common/store.js   # the ONLY data layer: JSON defaults + localStorage
│   │   ├── common/images.js  # photo name → URL (Vite import.meta.glob)
│   │   ├── shop/             # today's js/ecommerce (controller, views)
│   │   └── admin/            # today's ecommerce-admin/src/js/admin, adapted
│   ├── data/                 # products.json, user.json, customer.json (from the Firestore export)
│   ├── css/  images/  assets/
├── data-export/              # raw Firestore export 2026-12-14 (stage 0 backup)
├── docs/                     # Vite build for GitHub Pages (emptied on every build)
└── CLAUDE.md  ARCHITECTURE.md  IMPROVEMENT_PLAN.md  README.md
```

(Vite needs `index.html` at the project root; that's why the HTML pages move out of `src/`.)

## Sessions

| Session | Stages | Result |
| --- | --- | --- |
| A | 0 + 1 | Data safe; project builds with Vite (looks the same as today) |
| B | 2 | Shop runs without Firebase, photos back (**B1 fixed locally**) |
| C | 3 | Admin merged as local product editor |
| D | 4 + 5 | Cleanup, accessibility, docs; publish; Firebase locked down |
| later | Phase 2 | Backend admin (separate plan) |

---

## Stage 0: Protect the data (Session A)

- [x] **0.1 Export.** Claude reads all 6 Firestore collections (read-only web API) and saves them as JSON into `data-export/2026-12-14/` (one file per collection, Firestore wrappers removed). Check: document counts match 1 / 1 / 2 / 8 / 20 / 35.
- [x] **0.2 Lock the rules** (Sergey, Firebase console → Firestore → Rules → paste → Publish). These keep the *current* live shop working until stage 5, but nobody can change products, users or customers any more:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Reference data: anyone can read, nobody can change
    match /productItems/{id}  { allow read: if true; allow write: if false; }
    match /usersData/{id}     { allow read: if true; allow write: if false; }
    match /customersData/{id} { allow read: if true; allow write: if false; }
    // Demo cart: the live shop adds, changes and removes cart lines
    match /cartsData/{id}     { allow read, write: if true; }
    // Orders: can be placed, never changed or deleted
    match /ordersData/{id}     { allow read, create: if true; }
    match /orderItemsData/{id} { allow read, create: if true; }
  }
}
```

- [x] **0.3 Test.** Sergey: on the live site add to cart, change qty, place an order → all work. Claude: a write to `productItems` from the terminal is refused (403); collections still readable.
  - Claude part done 2026-12-14: product create, customer change, order delete, order change → all 403 PERMISSION_DENIED; reads 200; data unchanged. Sergey part done: live add to cart, qty change, order placed (order 1DH4KO85).
- [x] **0.4 Commit** `data-export/` + this plan + `CLAUDE.md` + `ARCHITECTURE.md` on `upgrade-2026`.

## Stage 1: Parcel → Vite (Session A)

- [x] **1.1** Create branch `upgrade-2026`. (Done 2026-12-14 with commit `14abc4d8`.)
- [x] **1.2** `package.json`: remove Parcel fields (`source`, `browserslist`), unused `process`; add `vite` (one dev dependency, current stable version, checked with `npm view vite version`); scripts `dev`, `build`, `preview`. Fix name/license fields.
- [x] **1.3** Add `vite.config.js`: pages `index.html` (+ `admin.html` from stage 3), `base: "./"`, build to `dist/` for now (switch to `docs/` in stage 5 so the live site isn't touched).
- [x] **1.4** Move `src/index.html` → `index.html`, fix paths, remove the comment before `<!DOCTYPE>`, close the popup `div`, fix title "Aviation Marketplace".
- [x] **1.5** Fix icon file-name case (`Icon-*.png` → `icon-*.png`, two-step `git mv` because macOS ignores case).
- [x] **1.6** `.gitignore`: add `dist/`; remove the stray tracked `parcel-cache` file (ask). Old `.parcel-cache/` folder → `_to_delete/` (ask).
  - Done 2026-12-14: `dist/` was already ignored; empty `parcel-cache` git-removed; `.parcel-cache/` (30 MB) and old Parcel `dist/` (72 MB) → `_to_delete/ecommerce-avia-parcel-cache`, `_to_delete/ecommerce-avia-dist-old`. Also fixed: duplicate `updateDoc` import (Vite refused to build). Vite 8.4.3; config uses `rolldownOptions` (Vite 8 name for `rollupOptions`); license field set to MIT to match `LICENSE.md`.
- [x] **Test:** `npm install` → `npm run dev` → shop looks exactly as today (photos still missing, Firebase still used). `npm run build` + `npm run preview` → same. Live site unchanged.
  - Done 2026-12-14: Sergey checked `npm run dev` at 375 px and desktop: same as live, only the known photo errors in the console. Claude: `npm run build` OK (≈ 300 KB JS+CSS), `npm run preview` serves all assets with relative `./assets/` paths.

## Stage 2: Local data + photos, no Firebase (Session B), fixes B1

- [x] **2.1** Create `src/data/products.json` (35), `user.json`, `customer.json` from the export, keeping field names (`itemPrice` as number, etc.).
- [x] **2.2** Create `src/js/common/images.js`: `import.meta.glob("../../images/*.jpeg", { eager: true, import: "default" })` → map file name → URL. Missing name → a neutral placeholder.
- [x] **2.3** Create `src/js/common/store.js` (the data layer) with small functions: `getProducts()`, `getUser()`, `getCustomer()`, `getCart()` / `saveCart()`, `getOrders()` / `addOrder()`, `resetDemoData()`. Storage keys start with `avia.` Products = admin override from `localStorage` if present, else `products.json`.
- [x] **2.4** Controller: replace every `modelFirebase` call with `store` calls; remove the image-URL loop and the Storage code; order number and ids from `crypto.randomUUID()` (built into browsers, replaces `uuid`).
- [x] **2.5** Remove `firebase` and `uuid` from `package.json`; delete `model-firebase.js` from the shop (kept in git history and in the export for phase 2).
- [x] **2.6** Update the welcome popup text (no Firestore; cart/orders are kept in your browser; "Reset demo" link).
  - Done 2026-12-15 (Session B). Differences from the plan: also `orders.json` + `order-items.json` (Sergey: old demo orders as starting history, cart starts empty); order `OT8Z7DIP` left out (no order lines in the export; `1DH4KO85` was never in the export). JSON fields put in a fixed readable order. `store.js` also has `getOrderItems()`, `createId()`, `createOrderNumber()`. Firebase settings + collection names removed from `constants.js`. Fixed on the way: order history now refreshes right after an order. "Reset demo data" = a button in the welcome popup (with confirm). `renderSpinner()` / spinner CSS now unused → stage 4. Built JS 291 KB → 81 KB; `npm audit`: 0 vulnerabilities. Page still loads the Open Sans font from Google Fonts (not Firebase; self-hosting optional in stage 4).
- [x] **Tests:** (2026-12-15: Sergey ran all in dev: photos back, totals match $1685 / $50.55 / $1735.55, all works. Claude: build + preview serve page, JS and all photos; built site 1.2 MB.)
  - Fresh start (DevTools → Application → clear storage): 35 products **with photos**, sorted by name; first view < 1 s.
  - DevTools → Network: **no** requests to `googleapis.com`.
  - Known values: add product A (price P₁) ×2 and B (P₂) ×1 → items = 2·P₁ + P₂; handling = 3 % of items; total = items + handling. Claude prepares the exact numbers from `products.json` before the test.
  - Reload → cart still there. Place order → cart empties, order appears in history with the same totals. Private window → its own empty cart.
  - `npm run build` + `preview` → same results.

## Stage 3: Merge the admin as a local product editor (Session C)

Done slowly with explanation: compare the two repos file by file first (Claude shows what's identical, what differs, what moves where).

- [x] **3.1** Copy admin JS into `src/js/admin/`, its page into `admin.html`, CSS into `src/css/admin.css` (the shop already has an older `admin.css`: compare first). Commit: `Copy admin panel from ecommerce-admin`.
- [x] **3.2** Switch the admin to `store.js`: table of products (and the user/customer record). Clone, edit, delete (**with confirmation**). Numbers stay numbers (input type `number` for price/qty). Commit.
  - Done 2026-12-25 (Session C). Differences from the plan: only **products** are editable (one user + one customer record: clone/delete make no sense there). `admin.css`, photos and favicon were identical, so only the page + 3 JS files were copied. The Firestore-only buttons went already here (their code is gone). Shop made safe for deleted products: cart line skipped, old orders show "Product no longer available". Claude's browser tests passed (dev + build); Sergey's test passed too.
  - Decided for 3.3: the admin Reset restores **products only** (cart and orders stay).
- [x] **3.3** New buttons: **Export products.json** (download, to update the repo defaults), **Reset to default data**. Drop the Firestore-only features (backup-vs-live view, "to integers"). Commit.
- [x] **3.4** Links: shop footer "Admin (demo)" → `admin.html`; admin "Back to shop" → `index.html` (relative, not the GitHub URL).
  - 3.3 + 3.4 done 2026-12-25. Export of unedited data is byte-identical to `src/data/products.json`. Extra fix: new orders keep the price they were placed at (old demo orders have no saved price, they show today's).
- [x] **3.5** In `ecommerce-admin`: README note "Moved into ecommerce-avia (admin.html)". Commit there (ask). Sergey archives the repo on github.com after stage 5.
  - Done 2026-12-25: README note + `ARCHITECTURE.md` committed in `ecommerce-admin` (pushed 2026-12-25).
- [x] **Tests** (2026-12-25: Sergey + Claude, all OK): change a price in admin → shop shows it after reload (same browser) and the cart total follows; clone → new product appears with its photo; delete asks first; Reset restores 35 products; exported JSON opens and matches the screen.

## Stage 4: Cleanup, accessibility, docs (Session D)

- [x] **4.1** `git rm` (stays in history): `src/drafts/`, `src/data/backup.js`, `src/data/master-data.js`, the 4 empty `model-*.js` classes, the dead `deleteObjectFromArrayByDocId`. (Duplicate `updateDoc` import: already fixed in stage 1, it broke the Vite build.) List shown first, ask before each.
  - Done 2026-12-25 (Session D). `src/drafts/` also held 22 git-ignored files (old admin code, 2023 backups; not in git history): moved to `_to_delete/ecommerce-avia-drafts-untracked/`. `model-user.js` was not empty: its one used function (find the customer) is now in `controller.js`.
- [x] **4.2** Remove "TEST-TBS" `console.log` lines and commented-out code blocks; unused spinner (`renderSpinner`, `createSpinner`, `spinner.css`); `integerNames` in `constants.js` if unused.
  - Code part done 2026-12-25: test logs, commented-out JS and CSS, spinner code, `integerNames`, `messageArrayTest` removed. Built CSS byte-identical after the comment cleanup; automated click-through (375 + 1280 px) passed. `spinner.css` deleted.
- [x] **4.3** Accessibility: `alt` = product name on every photo; product cards reachable by keyboard (real `<button>` or `tabindex` + Enter); visible focus style; popup closable with Esc; contrast check; one `<h1>`.
  - Done 2026-12-25: photo `alt` + clear button names; visible shop title (`<h1>`), `<main>`/`<aside>` regions, heading order; product names are real buttons, green focus outline, focus moves to each new screen; popups: Esc, page behind is `inert`, focus returns, address labels linked. Contrast was already OK, no colors changed. Checked with axe-core (temporary, not a dependency): 0 issues on all screens at 375 + 1280 px; full keyboard order passed. Sergey tested: OK.
  - Seen for 4.4: on a phone the cart screen has an empty gap above "Cart" when there are few items (old layout, `column-reverse`). Optional: a "Skip to cart" link (from the product list, keyboard users pass all 35 products first).
- [x] **4.4** Mobile check of every screen (product list, card, cart, checkout, order, popup, admin) at 375 px.
  - Done 2026-12-25: main find: with ~12 products in the cart the phone product list shrank to zero height (old layout). Now cart photos and order numbers are one sideways row on phones and the panel is max 60 % high. Also: gap gone, 44 px tap targets, no text below 12 px, screens open at their top, "Skip to cart" link. Fixed a 4.3 bug: after Esc, focus stayed on the hidden "Reset demo data" button. 140 automated checks passed (375 + 1280 px).
  - Found and fixed the same day (old bugs): (a) the payment popup always preselects "Wire transfer", not the current method; (b) on a placed order, clicking the address or payment block opens the update popup, and clicking the cart block opens the cart.
- [x] **4.5** Docs: rewrite `README.md` (what, how to run, live link, "learning project" note, screenshot); one license (MIT or ISC: Sergey decides); update `ARCHITECTURE.md` and `CLAUDE.md` to the new structure.
  - Done 2026-12-25: README rewritten with 2 screenshots (`screenshots/`), `ARCHITECTURE.md` rewritten (old one: `git show 14abc4d8:ARCHITECTURE.md`), `CLAUDE.md` updated. License: MIT in both places already.
- [x] **4.6** `.gitignore`: add secret-type patterns (`.env*`, `*.pem`, `*.key`, `*.p12`, `id_rsa*`, `credentials*`, `secrets*`, `*token*`); none are listed today.
- [x] **Tests:** full click-through with keyboard only; full click-through at 375 px and 1280 px; console clean; `npm run build` size report (expect ≈ 1.5 MB incl. photos, vs 472 MB `/docs` today).
  - Claude's part done 2026-12-25: 152 automated checks passed (order by keyboard only, click-through at 375 + 1280 px, 0 axe-core issues, no console errors); built site 1.3 MB; `npm audit` 0. Sergey's final test: OK.

## Stage 5: Publish (Session D)

- [x] **5.1** `vite.config.js`: output to `docs/` with `emptyOutDir: true`. Build. This replaces the 413 old build files in `/docs` (ask before committing; they stay in history).
- [x] **5.2** Pre-push checks: `gitleaks` (redacted) on the branch, no secret-type files staged, `.gitignore` OK. Report.
- [x] **5.3** Merge `upgrade-2026` → `main`, push (ask). GitHub Pages redeploys in ~1 min.
- [x] **5.4** Live checks: <https://sergeymoryakov.github.io/ecommerce-avia/> and `/admin.html` at both widths; photos; cart → order flow; no requests to Firebase; portfolio card #1 shows the site.
  - 5.1–5.4 done 2026-12-25: published with commit `12a0ae44` (old live version: `0c9fc0b8`). `docs/` 472 MB → 1.3 MB. Live tests: 154 checks passed at 375 + 1280 px (shop, admin, order flow, keyboard, axe-core); servers contacted: only github.io + Google Fonts.
- [x] **5.5** Firebase: set Firestore rules to deny everything (`allow read, write: if false;`). Keep the Firebase project for phase 2 (decide then whether to reuse or delete it). Old builds in git history contain the public web key: harmless once rules deny everything; also tick off the to-do "restrict API keys".
- [x] **5.6** Sergey on github.com: archive `ecommerce-admin`; check the pinned repo/portfolio texts.
- [x] **5.7** Update `docs/phase-2-triage.md` (B1 = done, how), `docs/local-inventory.md`, `PROJECT_CONTEXT.md`; then continue the triage at B2.
  - 5.5–5.7 done 2026-12-25: rules closed by Sergey; read, write and delete tested on all 6 collections: 403. `ecommerce-admin` archived. Workspace notes updated. Firebase project kept for phase 2.

## Phase 2 (later): backend admin, outline only

1. Choose the backend (Firebase Firestore + Auth again on the free plan, or an alternative such as Supabase): compare cost, lock-in and learning value at that time.
2. Write a second version of `store.js` that talks to the backend; shop and admin code stay as they are.
3. Admin sign-in (only Sergey's account may write); security rules written and **tested** before going live.
4. Seed the database from `src/data/*.json`.
5. Optional: per-visitor carts (anonymous sign-in), split the 1,200-line controller.

## Log

- 2026-12-14: Review, tests, `ARCHITECTURE.md` (both repos), plan agreed (D1–D6). Next: Session A, stage 0.1.
- 2026-12-14 (later): 0.1 export saved to `data-export/2026-12-14/` (cartsData 4 lines, not 2: incl. Sergey's test). 0.2 rules published by Sergey. 0.3 terminal + live UI tests passed (order 1DH4KO85). 0.4 committed on `upgrade-2026`. Next: stage 1.1 (branch exists), 1.2.
- 2026-12-14 (later): Stage 1 done (1.2–1.6 + test), 6 commits on `upgrade-2026` (branch pushed to GitHub as backup after the session). Vite 8.4.3. Next: Session B, stage 2.1.
- 2026-12-15: Stage 2 done (2.1–2.6 + tests): shop runs without Firebase, photos back (B1 fixed locally), 7 demo orders as starting history, Reset demo data button. Next: Session C, stage 3 (merge admin).
- 2026-12-25: Session C started: 3.1 + 3.2 done, 3 code commits on `upgrade-2026` (local, not pushed). Next: Sergey tests the admin, then 3.3 (Export + Reset buttons), 3.4 (links).
- 2026-12-25 (later): Sergey tested 3.2: OK. 3.3 + 3.4 + order price fix done (local commits, not pushed). Next: Sergey's short test, 3.5 (README note in `ecommerce-admin`), push as backup, then Session D (stage 4).
- 2026-12-25 (evening): Stage 3 done (3.5 + Sergey's tests). `upgrade-2026` pushed as backup after a gitleaks check (no leaks). Next: Session D, stage 4.1.
- 2026-12-25 (night): Session D started: 4.1 done, 4.2 done except deleting `spinner.css`. Local commits, not pushed. Next: 4.3 (accessibility).
- 2026-12-25 (night, later): 4.2 + 4.3 done (local commits, not pushed). Next: Sergey tries the keyboard, then 4.4 (mobile check).
- 2026-12-25 (night, later): 4.4 done (local commits, not pushed). Next: Sergey tries it on phone width, decides on the 2 small bugs under 4.4, then 4.5 (docs) + 4.6 (`.gitignore`).
- 2026-12-25 (night, later): 2 old bugs fixed (payment preselection, clicks on placed orders), 4.5 + 4.6 done (local commits, not pushed). Next: Sergey's final test, push as backup, then stage 5 (publish).
- 2026-12-25 (night, later): Session D: 5.1–5.4 done, **new shop is live**. Next: Sergey closes the Firestore rules (5.5) and archives `ecommerce-admin` (5.6), then 5.7 (workspace notes).
- 2026-12-25 (night, end): **Phase 1 complete** (stages 0–5). Phase 2 (backend admin) only if wanted, as a separate plan. Workspace continues with triage B2.
