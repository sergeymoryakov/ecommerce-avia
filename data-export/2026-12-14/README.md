# Firestore export 2026-12-14

Backup of Firebase project `ecommerce-c2b5f` taken before the rules were locked (IMPROVEMENT_PLAN stage 0.1).
Read with the public web API, no changes made. All data is fictitious demo data.

- `raw/`: exactly what Firestore returned (typed values like `{"integerValue": "3"}`).
- `*.json`: the same documents as plain JSON (numbers as numbers), sorted by `docId`. Source for `src/data/` in stage 2.

| Collection | Docs | Note |
| --- | --- | --- |
| usersData | 1 | demo buyer `1001` |
| customersData | 1 | `c001`, handling fee 3 % |
| productItems | 35 | `itemImg` names all exist in `src/images/` |
| cartsData | 4 | 3 lines for `1001` (incl. Sergey's test 2026-12-14), 1 orphan line for non-existent user `1002` |
| ordersData | 8 | 2023-10-10 → 2026-05-07 |
| orderItemsData | 20 | all linked to an existing order |
