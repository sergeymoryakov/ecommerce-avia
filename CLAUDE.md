# CLAUDE.md: ecommerce-avia (Aviation Marketplace)

Workspace rules from `~/Digital-Projects/CLAUDE.md` apply. This is a stand-alone sub-project: start every session **here**, then read `IMPROVEMENT_PLAN.md` (checkboxes = progress, log at the bottom).

- **GitHub:** <https://github.com/sergeymoryakov/ecommerce-avia> (public). Companion (to be merged, then archived): `../ecommerce-admin` (private).
- **Live:** <https://sergeymoryakov.github.io/ecommerce-avia/> (portfolio card #1, pinned on the profile).
- **Deploy:** GitHub Pages from `main`, folder `/docs`. Pushing `main` with a changed `/docs` = deploying. Work happens on branch `upgrade-2026` until stage 5.
- **Stack today (verified 2026-12-14):** plain JS + Parcel 2 + Firebase Firestore/Storage. Parcel is not in `package.json` and the build currently fails (`@lezer/lr` issue, see `ARCHITECTURE.md`).
- **Stack target (phase 1):** plain JS + Vite, no backend: JSON data in `src/data/`, browser `localStorage`, all data access in `src/js/common/store.js`.
- **Run locally:** today: not possible without a workaround. After stage 1: `npm install`, `npm run dev`.
- **Firebase project:** `ecommerce-c2b5f` (Spark plan; don't upgrade to Blaze). Storage locked; Firestore rules locked 2026-12-14 (stage 0.2): products/users/customers read-only, orders create-only, carts open. The web config in the code is public by design; don't copy it into docs.
- **Data:** all people, companies and products are fictitious. Demo customer handling fee = 3 %.
- **Docs:** `ARCHITECTURE.md` (how it works now), `IMPROVEMENT_PLAN.md` (what we're doing).
