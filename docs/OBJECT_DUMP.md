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
8. On the Latest PR (currently https://github.com/ioBroker/ioBroker.repositories/pull/7354): attach the file (see below). Comment text can say the dump is attached; do not embed the JSON.

REST alternative: `scripts/export-object-dump.ps1 [-RestUrl http://host:8093]` exports every object type of `fronius-fake-sm.0`, merges state values, writes `docs/object-dump/fronius-fake-sm.0.json` and runs the repochecker (exit code 1 on errors). Plain `GET /v1/objects?filter=…` without `&type=` returns only states. Check that the instance runs the version under review first (`system.adapter.fronius-fake-sm.0` → `common.version`).

## Validate locally before upload

```powershell
cd ..\ioBroker.repositories
node -e "const {checkObjectStructure}=require('@iobroker/repochecker/lib/objectStructure');const r=checkObjectStructure(require('../iobroker.fronius-fake-sm/docs/object-dump/fronius-fake-sm.0.json'),'fronius-fake-sm');console.log(r.errors,r.warnings)"
```

Must print `[] []`.

## Upload from the CLI

GitHub's official attachment API (`gh … --attach`) only accepts images/videos and requires push access to the target repo, so it cannot attach JSON to ioBroker.repositories. Use the session-based upload of `gh attach` (or `gh image`):

```powershell
gh extension install sudosubin/gh-attach
$env:GH_ATTACH_SESSION_TOKEN = '<user_session cookie from github.com, DevTools → Application → Cookies>'
gh attach docs/object-dump/fronius-fake-sm.0.json -R ioBroker/ioBroker.repositories --markdown
Remove-Item Env:GH_ATTACH_SESSION_TOKEN
```

The output `[fronius-fake-sm.0.json](https://github.com/user-attachments/files/<id>/fronius-fake-sm.0.json)` goes into a PR comment, followed by `RE-CHECK!`. The `user_session` value grants full account access: set it only in your own terminal, clear the shell history afterwards, and never commit or paste it.

## Lessons learned (2026-12)

- Inline paste of a template dump into PR #7354 was rejected (“object dump is missing”). A live file attachment is required for the review to start.
- A states-only REST export produced 67× E3009 (missing `info`/`meter`/`local`/`inverter` parents).
- The complete dump exposed E2003 in 0.5.57: `inverter` was a `channel` with the per-SN `device` below it. Fixed by creating `inverter` as `folder` and migrating existing installs; requires a new release before the dump is clean.
