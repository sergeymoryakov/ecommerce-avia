# ARCHITECTURE: ecommerce-avia (Aviation Marketplace)

How the app is built on branch `upgrade-2026`, as of 2026-12-25 (end of stage 4).
The old version (Parcel + Firebase, review and test results of 2026-12-14) is described in this file's git history: `git show 14abc4d8:ARCHITECTURE.md`.

## At a glance

| | |
| --- | --- |
| What | Demo B2B shop for aviation parts + a local product editor (admin page) |
| GitHub | <https://github.com/sergeymoryakov/ecommerce-avia> (public) |
| Live | <https://sergeymoryakov.github.io/ecommerce-avia/> (still the old version until stage 5) |
| Stack | HTML, CSS, plain JavaScript (ES modules), Vite 8 (only dependency) |
| Backend | None. Default data = JSON files; visitor changes = browser `localStorage` |
| Build | `npm run build` → `dist/` (about 1.3 MB with photos); from stage 5 → `docs/` |
| Deploy | GitHub Pages from `main`, folder `/docs` |

## Folder structure

```text
ecommerce-avia/
├── index.html                # shop page: header, empty main + cart areas, popup
├── admin.html                # admin page: product editor
├── vite.config.js            # two pages, relative links, output folder
├── src/
│   ├── js/
│   │   ├── common/
│   │   │   ├── store.js      # the ONLY data layer: JSON defaults + localStorage
│   │   │   ├── images.js     # photo file name → URL (unknown name → placeholder)
│   │   │   └── constants.js  # payment methods, popup texts
│   │   ├── ecommerce/        # shop
│   │   │   ├── index.js      # entry: starts the controller
│   │   │   ├── controller.js # state, all event handling, order logic (~1,000 lines)
│   │   │   └── view-*.js     # build the HTML: products, cart, orders, popup
│   │   └── admin/            # admin page: index, controller, view
│   ├── data/                 # products (35), orders (7), order-items (20), user, customer
│   ├── css/                  # index.css imports the others; reset.css is loaded first
│   ├── images/               # 49 product photos (35 products use them)
│   └── other_assets/         # favicon, icons
├── data-export/              # Firestore export 2026-12-14 (backup, not used by the app)
├── screenshots/              # README pictures
└── docs/                     # the live site; old Parcel builds until stage 5
```

## How the shop runs

1. `index.js` creates the `Controller` and calls `initializeAppMain()`.
2. The controller loads all data through `store.js` into one object, `dataBase`. Cart lines of deleted products are skipped.
3. There is no login: the session user is always the one user in `user.json`.
4. The welcome popup opens; behind it, the product list (`<main>`) and the cart and orders (`<aside>`) are drawn.
5. Three click listeners (main, aside, popup) find the clicked button by its CSS class or id. Views only build HTML; the controller decides what happens.
6. Every cart change is saved at once with `store.saveCart()`.
7. **Place order:** the order and its lines are saved (with the price of that day), the cart is emptied, and the order page opens.

```text
src/data/*.json ──defaults──▶ store.js ◀──read/write──▶ localStorage (this browser only)
                                 ▲   ▲
                      shop controller   admin controller
```

The admin page saves its product list to `avia.products`; the shop shows the changes after a reload.

## Data

| `localStorage` key | Contains | If missing |
| --- | --- | --- |
| `avia.products` | product list edited in the admin | `products.json` |
| `avia.cart` | cart lines: docId, itemId, qty, userId | empty cart |
| `avia.orders` | order headers: orderId, customer, prices, payment method, date | `orders.json` |
| `avia.orderItems` | order lines: orderId, itemId, qty, price, currency | `order-items.json` |

- `itemId` links products, cart lines and order lines; `orderId` links an order to its lines.
- Price check: items = sum of price × quantity; handling = 3 % of items; total = items + handling. Example: 2 × $64,000,000 = $128,000,000 + $3,840,000 = $131,840,000.
- To change the default products for everyone: edit in the admin → Export products.json → replace `src/data/products.json` → build.

## Accessibility and layout rules

- Real `<button>`s for every action, clear names for icon buttons, product name as photo `alt`.
- One `<h1>` per page; visible focus outline; "Skip to cart" is the first Tab stop.
- After a screen change, `focusContainerLeft()` moves focus and scroll to the top of the new screen.
- Popups: `openPopup()` / `closePopup()`; the page behind is `inert`, Esc closes, focus returns.
- Below 576 px: cart panel on top (max 60 % high, photos and orders in one sideways row), tap targets 44 px.

## Known limits

- `controller.js` is still long; splitting it is optional in phase 2.
- The billing address can't be changed (on purpose; the popup shows a message).
- Prices are shown without thousands separators.
- The font Open Sans is loaded from Google Fonts.
- Git history is large (about 260 MB) because of `node_modules` and old builds committed in 2023.
