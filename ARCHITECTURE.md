# ARCHITECTURE: ecommerce-avia (Aviation Marketplace shop)

How the shop is built today, as found on 2026-12-14 (Phase 2, item B1).
Companion repo: `ecommerce-admin` (admin panel for the same database), see its own `ARCHITECTURE.md`.

## At a glance

| | |
| --- | --- |
| What | Demo B2B shop for aviation parts: browse products, cart, checkout, order history |
| GitHub | <https://github.com/sergeymoryakov/ecommerce-avia> (public) |
| Live | <https://sergeymoryakov.github.io/ecommerce-avia/> (portfolio card #1, pinned) |
| Stack | HTML, CSS, plain JavaScript (ES modules, MVC-style classes), Parcel 2 bundler |
| Backend | Firebase project `ecommerce-c2b5f`: Firestore (data) + Storage (images, now broken) |
| Deploy | GitHub Pages from `main` branch, `/docs` folder. `npm run build` writes into `/docs`, then commit + push |
| Last code change | 2023-10-15 (spinner); 2023-12-11 `npm update` only |

## Folder structure

```text
ecommerce-avia/
├── src/                      # source (Parcel entry: src/index.html)
│   ├── index.html            # 2 empty containers + popup; JS builds everything else
│   ├── css/                  # reset, index, products, cart, checkout, order, popup, spinner, admin (unused)
│   ├── js/
│   │   ├── common/
│   │   │   ├── constants.js      # collection names, payment methods, popup texts, (unused) Firebase config
│   │   │   └── model-firebase.js # Firebase init + Firestore/Storage calls (config is hard-coded here)
│   │   └── ecommerce/
│   │       ├── index.js          # entry: new Controller().initializeAppMain()
│   │       ├── controller.js     # ~1,200 lines: state, data loading, all event handling, order logic
│   │       ├── view-products.js  # product list + product card
│   │       ├── view-cart.js      # cart, checkout panel, prices
│   │       ├── view-orders.js    # order summary / order details
│   │       ├── view-popup.js     # disclaimer + message popups
│   │       └── model-*.js        # 4 near-empty classes (only model-user has 1 helper)
│   ├── data/                 # master-data.js (spec + seed data), backup.js (DB snapshot); not used by the shop
│   ├── images/               # 49 product photos (35 used by products); NOT used by the code today
│   ├── other_assets/         # favicon + 4 UI icons
│   └── drafts/               # old HTML/JS experiments (committed, although .gitignore lists drafts/)
├── docs/                     # build output served by GitHub Pages (413 files, 472 MB: old builds pile up)
├── dist/                     # local build output (ignored)
├── package.json              # deps: firebase ^10.3.1, uuid ^9; dev: process. Parcel itself is NOT listed
├── parcel-cache              # empty stray file (tracked)
└── LICENSE.md, README.md
```

## How it runs (data flow)

1. `index.js` creates the `Controller` and calls `initializeAppMain()`.
2. **Load everything:** reads all 6 Firestore collections into one in-memory object `dataBase` (no login, no filtering on the server).
3. **Images:** for each product (35), asks Firebase Storage for a download URL **one after another** (`await` in a loop) and stores it in `imageLinksMap`. Views set `img.src` from that map.
4. **"Login":** the session user is simply `usersData[0]` (user `1001`, customer `c001`). Their cart, orders and billing details are filtered from `dataBase`.
5. Shows the welcome disclaimer popup, renders the product list (left) and cart/orders summary (right), attaches 3 click listeners (left, right, popup) that route by CSS class / element id.
6. **Cart actions** write straight to Firestore `cartsData` (add / update qty / delete) and update the local copy.
7. **Place order:** writes one `ordersData` doc + one `orderItemsData` doc per cart line, deletes the cart docs, re-reads the whole database, shows the order. The writes are not awaited, so the re-read can race them.

```text
Browser (shop) ──read all──▶ Firestore (6 collections) ◀──read/write all── Browser (admin panel)
      │  └──write carts/orders──▶                                   (same config, no login)
      └──getDownloadURL──▶ Firebase Storage  ✗ HTTP 402 since 2026-02
```

## Data model (Firestore collections)

| Collection | Docs (2026-12-14) | Key fields | Written by |
| --- | --- | --- | --- |
| `usersData` | 1 | userId, custId, userName, userEmail, userPhone, userAdmin | admin |
| `customersData` | 1 | custId, custLegalName, custBillToAddress, custHandlingFee, paymentMethod | admin |
| `productItems` | 35 | itemId, itemName, itemPN, itemSN, itemCat, itemCondition, itemCertification, itemPrice (int), itemQty, itemLeadTime, itemImg | admin |
| `cartsData` | 2 | userId, itemId, qty | shop |
| `ordersData` | 8 | orderId (8 chars), userId, cust*, price*, paymentMethod, orderDate (ms) | shop |
| `orderItemsData` | 20 | orderId, itemId, qty | shop |

Every document stores its own Firestore id as `docId` (UUID). All names and companies are fictitious.

## Test results (2026-12-14)

| Check | Result |
| --- | --- |
| Live page loads | ✅ 200 in 0.4 s; served build = latest source (2023-10-15) |
| Product images | ❌ Firebase Storage returns HTTP 402 (Spark plan can't serve `*.appspot.com` buckets since 2026-02-03) |
| Firestore reads | ✅ all 6 collections readable with the public web config |
| Data integrity | ✅ all 35 `itemImg` names exist in `src/images/`; prices are integers; no orphan order items; demo orders up to 2026-05-07 |
| Local build `npm start` / `npm run build` | ❌ fails: `Undefined dialect json specified`. Cause: Parcel isn't pinned in `package.json`, so `npx` fetches the newest Parcel, which pulls `@lezer/lr` 1.4.14 that breaks Parcel's JSON reader. ✅ Builds in 1.3 s with `@lezer/lr` pinned to 1.4.2 (tested in a scratch folder, project untouched) |
| UI in browser (both widths) | ✅ checked by Sergey: works as expected, image spaces empty |
| Firestore security rules | ❌ were fully open (`allow read, write: if true;`): anyone could read, change or delete all data. **Locked the same day** (plan stage 0.2): products/users/customers read-only, orders create-only, carts open; refused writes verified (403). Views use `textContent` (not `innerHTML`), so injected text can't run as code: the risk is vandalism, not hijacking |
| Storage | 🔒 locked by Firebase until upgrade to Blaze (decided: don't upgrade; use `src/images/`) |

## Known issues

**Broken / risky**
1. Images depend on Firebase Storage (402). The same photos are already in `src/images/`.
2. Slow start: ~35 sequential Storage requests before anything shows.
3. No authentication: anyone with the public config (it ships in every page) can read and write every collection, so the admin panel's separation gives no real protection. The real protection would be Firestore security rules (+ Firebase Auth). *Since 2026-12-14 the rules block changes to products/users/customers and to existing orders; carts stay open.*
4. Build depends on whatever Parcel is newest (not in `devDependencies`, no lockfile entry).
5. Icons tracked in git as `Icon-*.png`, imported as `icon-*.png`: works on macOS only (case-insensitive).

**Housekeeping**
6. `/docs` keeps every old build (472 MB); repo history is 261 MB because `node_modules` was committed in 2023.
7. `src/drafts/` committed despite `.gitignore`; stray `parcel-cache` file; `css/admin.css` unused.
8. Firebase config hard-coded in `model-firebase.js`; `updateDoc` imported twice.
9. Many "TEST-TBS" `console.log` lines left in; 4 empty model classes; `deleteObjectFromArrayByDocId` has a bug (`filter` instead of `findIndex`) but is never called.
10. Title typo "Aviaton"; `<!--` comment before `<!DOCTYPE>`; popup `div` not closed in `index.html`.
11. Accessibility: product images have no `alt` text; most actions are real `<button>`s, but product cards are clickable `div`s (not keyboard-reachable).
12. README says MIT, `package.json` says ISC.
