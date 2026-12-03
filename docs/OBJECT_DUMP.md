# Object dump for Latest PR

## Hard rules

1. Use a **live Admin export** of a running `fronius-fake-sm.0` instance (adapter working, typical states present).
2. Filename must be exactly `fronius-fake-sm.0.json`.
3. Attach the file to the Latest PR as a **file attachment**. Never paste JSON into the PR comment body — the repository bot will treat the dump as missing.
4. A template generated from `io-package.json` `instanceObjects` is **not** valid for review. Admin exports are a flat object map with `_id` keys and fields like `acl`, `from`, `ts`, `val`, `ack` — not `{ "objects": [ ... ] }`.

Official guide (EN): https://github.com/ioBroker/ioBroker.repochecker/blob/master/OBJECTDUMP.md  
Official guide (DE): https://github.com/ioBroker/ioBroker.repochecker/blob/master/OBJECTDUMP_de.md

## How to export (Admin)

1. Install/run the published version under review (e.g. 0.5.57).
2. Admin → expert mode (face icon green) → Objects.
3. Expand `fronius-fake-sm` → select instance `fronius-fake-sm.0`.
4. Download → keep defaults → **Only selected**.
5. Optional: enable **Do not export values of states** if values contain secrets.
6. Save as `fronius-fake-sm.0.json`.
7. Copy into `docs/object-dump/fronius-fake-sm.0.json` in this repo and commit when ready.
8. On the Latest PR (currently https://github.com/ioBroker/ioBroker.repositories/pull/7354): attach the file via GitHub UI (drag-and-drop on a new comment). Comment text can say the dump is attached; do not embed the JSON.

## Lessons learned (2026-12)

Inline paste of a template dump into PR #7354 was rejected (“object dump is missing”). A live Admin file attachment is required for the review to start.
