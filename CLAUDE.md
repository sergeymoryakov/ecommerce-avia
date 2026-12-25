# CLAUDE.md: ecommerce-avia (Aviation Marketplace)

Workspace rules from `~/Digital-Projects/CLAUDE.md` apply. This is a stand-alone sub-project: start every session **here**, then read `IMPROVEMENT_PLAN.md` (checkboxes = progress, log at the bottom).

- **GitHub:** <https://github.com/sergeymoryakov/ecommerce-avia> (public). Old companion `../ecommerce-admin` (private): merged here, archived on GitHub 2026-12-25.
- **Live:** <https://sergeymoryakov.github.io/ecommerce-avia/> (portfolio card #1, pinned on the profile).
- **Deploy:** GitHub Pages from `main`, folder `/docs`. Pushing `main` with a changed `/docs` = deploying. For bigger changes use a branch and merge when tested.
- **Stack:** plain JS + Vite 8, no backend: data in `src/data/*.json` + browser `localStorage` (keys `avia.*`), all data access in `src/js/common/store.js`, photos via `src/js/common/images.js`. Two pages: `index.html` (shop), `admin.html` (product editor).
- **Keep:** keyboard use, focus handling and phone layout (rules in `ARCHITECTURE.md`); test at 375 px and 1280 px, also with 10+ products in the cart.
- **Run locally:** `npm install`, then `npm run dev` (http://localhost:5173). Build: `npm run build` → `docs/` (this is what goes live); test it with `npm run preview`.
- **Firebase project:** `ecommerce-c2b5f` is not used any more. Rules deny everything since 2026-12-25 (checked: 403). Kept for a possible phase 2 (backend admin); don't upgrade to Blaze. The web config in old code is public by design; don't copy it into docs.
- **Data:** all people, companies and products are fictitious. Demo customer handling fee = 3 %.
- **Docs:** `ARCHITECTURE.md` (how it works now), `IMPROVEMENT_PLAN.md` (phase 1 done 2026-12-25; phase 2 outline).
