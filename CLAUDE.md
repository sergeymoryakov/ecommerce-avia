# CLAUDE.md: ecommerce-avia (Aviation Marketplace)

Workspace rules from `~/Digital-Projects/CLAUDE.md` apply. This is a stand-alone sub-project: start every session **here**, then read `IMPROVEMENT_PLAN.md` (checkboxes = progress, log at the bottom).

- **GitHub:** <https://github.com/sergeymoryakov/ecommerce-avia> (public). Companion (to be merged, then archived): `../ecommerce-admin` (private).
- **Live:** <https://sergeymoryakov.github.io/ecommerce-avia/> (portfolio card #1, pinned on the profile).
- **Deploy:** GitHub Pages from `main`, folder `/docs`. Pushing `main` with a changed `/docs` = deploying. Work happens on branch `upgrade-2026` until stage 5.
- **Stack today (branch `upgrade-2026`, 2026-12-15):** plain JS + Vite 8, no backend: data in `src/data/*.json` + browser `localStorage` (keys `avia.*`), all data access in `src/js/common/store.js`, photos via `src/js/common/images.js`. `main` (live) is still the old Parcel + Firebase build.
- **Stack target (phase 1):** plain JS + Vite, no backend: JSON data in `src/data/`, browser `localStorage`, all data access in `src/js/common/store.js`.
- **Run locally:** `npm install`, then `npm run dev` (http://localhost:5173). Build: `npm run build` → `dist/`; test it with `npm run preview`.
- **Firebase project:** `ecommerce-c2b5f` (Spark plan; don't upgrade to Blaze). Only the live site on `main` still uses it (until stage 5). Storage locked; Firestore rules locked 2026-12-14 (stage 0.2): products/users/customers read-only, orders create-only, carts open. The web config in old code is public by design; don't copy it into docs.
- **Data:** all people, companies and products are fictitious. Demo customer handling fee = 3 %.
- **Docs:** `ARCHITECTURE.md` (how it works now), `IMPROVEMENT_PLAN.md` (what we're doing).
